import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";

import { useAgentStreamsStore } from "@/lib/store/agent-streams";

import { AgentArea } from "./agent-area";

// Agent 区形态由场景配置（spec 0001 §4 / spec 0002 §4）：需求端顾问单对话、
// 开发平台三模式 tab。对话模式已由 #40 接真（消息流 + 下任务输入，读 streams
// store / 用 react-query mutation），故静态渲染需 QueryClientProvider + 空 store。
function render(variant: "advisor" | "dev") {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <AgentArea variant={variant} projectId="p1" />
    </QueryClientProvider>,
  );
}

describe("AgentArea", () => {
  beforeEach(() => {
    useAgentStreamsStore.setState({ runs: {}, order: [] });
  });

  it("advisor 顾问单对话模式：只显示「顾问对话」，不出现直播 / 待处理", () => {
    const html = render("advisor");
    expect(html).toContain("顾问对话");
    expect(html).not.toContain("直播");
    expect(html).not.toContain("待处理");
  });

  it("advisor 顾问对话已接真：补充需求输入在，dev 下任务 / 角色卡不在", () => {
    const html = render("advisor");
    expect(html).toContain("补充需求");
    expect(html).not.toContain("给智能体下任务");
    expect(html).not.toContain("阶段默认");
  });

  it("dev 三模式 tab 骨架：对话 / 直播 / 待处理均就位", () => {
    const html = render("dev");
    expect(html).toContain("对话");
    expect(html).toContain("直播");
    expect(html).toContain("待处理");
  });

  it("dev 对话模式已接真：空 store 渲染下任务输入占位与空态引导", () => {
    const html = render("dev");
    expect(html).toContain("给智能体下任务…");
    expect(html).toContain("阶段默认");
  });
});
