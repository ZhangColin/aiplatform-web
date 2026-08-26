import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Wait } from "@/lib/agent/wait";
import { queryKeys } from "@/lib/api/keys";
import type { AgentRun, AgentStreamsState } from "@/lib/store/agent-streams";

import type { ChatFocus } from "./chat-mode";
import { AdvisorChat } from "./advisor-chat";

// 顾问对话问答卡（issue #52，spec 0002 §4 访谈循环）：PENDING 问答等待点在流内
// wait 分段处挂需求端变体卡（问答体可作答、审批体/转任务裁掉）；作答成功 →
// waits 失效重查、卡随 PENDING 消失（交互态 SSR 不覆盖，以「无 PENDING → 只剩
// 胶囊」锁消解口径）。
//
// 播种：waits 走 query cache（react-query SSR 可读）；run 走 mock——zustand v5
// 在 react-dom/server 下 server snapshot 读 `getInitialState()`（create 时快照，
// `react.mjs` useCallback 闭包捕获内部 api），`setState` 播种对静态渲染不可见
// （既有 SSR 测试因此只播种 query cache）。mock 单个 hook 直读种子状态，store
// 本体行为由 agent-streams.test 覆盖。
/** mock 读口状态形状：latestProjectRun 只读 runs/order（与真实签名一致）。 */
type SeedState = Pick<AgentStreamsState, "runs" | "order">;
const seed = vi.hoisted(() => ({ state: { runs: {}, order: [] } as SeedState }));

vi.mock("@/lib/store/agent-streams", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/store/agent-streams")>();
  return {
    ...actual,
    useAgentStreamsStore: <T,>(selector: (state: SeedState) => T): T => selector(seed.state),
  };
});

/** document-updated 提示胶囊（issue #54）：同样 SSR 读初始态，mock notices 读口。 */
type NoticesSeedState = {
  notices: Record<string, { documentUpdate?: boolean }>;
  ackDocumentUpdate: () => void;
};
const noticesSeed = vi.hoisted(() => ({
  state: { notices: {}, ackDocumentUpdate: () => {} } as NoticesSeedState,
}));

vi.mock("@/lib/store/project-notices", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/store/project-notices")>();
  return {
    ...actual,
    useProjectNoticesStore: <T,>(selector: (state: NoticesSeedState) => T): T =>
      selector(noticesSeed.state),
  };
});

function render(waits: Wait[], focus?: ChatFocus) {
  const qc = new QueryClient();
  qc.setQueryData(queryKeys.projects.waits("p1"), waits);
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <AdvisorChat projectId="p1" focus={focus} />
    </QueryClientProvider>,
  );
}

const questionWait: Wait = {
  waitId: "w1",
  kind: 1,
  kindName: "问答",
  status: 1,
  statusName: "待处理",
  summary: "确认两件事",
  runId: "r1",
  raisedAt: "2026-08-22T02:15:33Z",
  settledAt: "",
  settleOutcome: 0,
  settleOutcomeName: "",
  body: {
    from: "项目顾问",
    questions: [
      {
        header: "验证码渠道",
        question: "手机验证用哪种？",
        multiple: false,
        custom: true,
        options: [{ label: "短信验证码", description: "成本略高" }, { label: "暂不验证" }],
      },
    ],
  },
};

/** 带 wait 分段的 run：分段前后各留一段文本，用于断言卡挂「分段位」而非流底。 */
const runWithWaitSegment: AgentRun = {
  runId: "r1",
  projectId: "p1",
  status: "waiting",
  segments: [
    { kind: "text", id: "s1", data: { text: "顾问先梳理了目标" } },
    { kind: "wait", id: "s2", waitId: "w1", waitKind: "QUESTION", summary: "确认两件事" },
    { kind: "text", id: "s3", data: { text: "后续独立段落" } },
  ],
};

describe("AdvisorChat · 问答卡挂载（issue #52）", () => {
  beforeEach(() => {
    seed.state = { runs: { r1: runWithWaitSegment }, order: ["r1"] };
    noticesSeed.state = { notices: {}, ackDocumentUpdate: () => {} };
  });

  it("wait 分段处挂可交互问答卡：胶囊在、卡体紧随其后（分段位非流底）", () => {
    const html = render([questionWait]);
    // 琥珀胶囊保留为流内提示（票面要求），卡是可作答体（题干/选项/必答提示）
    expect(html).toContain("等待你的处理 · 确认两件事");
    expect(html).toContain("验证码渠道");
    expect(html).toContain("短信验证码");
    expect(html).toContain("每题选一个");
    // 分段位：胶囊 → 卡 → wait 分段之后的独立段落（若挂流底则卡会在其后）
    const capsuleIdx = html.indexOf("等待你的处理");
    const cardIdx = html.indexOf("验证码渠道");
    const afterIdx = html.indexOf("后续独立段落");
    expect(capsuleIdx).toBeGreaterThan(-1);
    expect(cardIdx).toBeGreaterThan(capsuleIdx);
    expect(cardIdx).toBeLessThan(afterIdx);
  });

  it("需求端变体裁剪：转任务 / 审批动作不出现", () => {
    const html = render([questionWait]);
    expect(html).not.toContain("转任务");
    expect(html).not.toContain("允许");
    expect(html).not.toContain("拒绝");
    expect(html).not.toContain("终止任务");
  });

  it("作答后消解口径：无 PENDING 问答 → 只剩胶囊、卡不在", () => {
    const html = render([]);
    expect(html).toContain("等待你的处理");
    expect(html).not.toContain("验证码渠道");
    expect(html).not.toContain("提交回答");
  });

  it("跨会话兜底：PENDING 问答无对应分段（刷新后流不在）→ 流底挂卡", () => {
    seed.state = {
      runs: { r1: { ...runWithWaitSegment, segments: runWithWaitSegment.segments.slice(0, 1) } },
      order: ["r1"],
    };
    const html = render([questionWait]);
    expect(html).not.toContain("等待你的处理");
    expect(html).toContain("验证码渠道");
  });

  it("深链高亮：focus 命中 waitId → 卡加 ring", () => {
    const html = render([questionWait], { kind: "wait", waitId: "w1" });
    expect(html).toContain("ring-primary");
  });
});

describe("AdvisorChat · PRD 更新提示胶囊（issue #54）", () => {
  beforeEach(() => {
    seed.state = { runs: {}, order: [] };
    noticesSeed.state = { notices: {}, ackDocumentUpdate: () => {} };
  });

  it("documentUpdate 置位 → 输入条上方出现提示胶囊", () => {
    noticesSeed.state = { notices: { p1: { documentUpdate: true } }, ackDocumentUpdate: () => {} };
    const html = render([]);
    expect(html).toContain("PRD 有更新");
    expect(html).toContain("文档");
  });

  it("未置位 → 不渲染胶囊", () => {
    const html = render([]);
    expect(html).not.toContain("PRD 有更新");
  });

  it("别的项目的置位不串台：按 projectId 键控", () => {
    noticesSeed.state = {
      notices: { p2: { documentUpdate: true } },
      ackDocumentUpdate: () => {},
    };
    const html = render([]);
    expect(html).not.toContain("PRD 有更新");
  });
});
