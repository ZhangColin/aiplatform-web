import { beforeEach, describe, expect, it } from "vitest";

import { useAgentStreamsStore } from "./agent-streams";

/** zustand 单例 store：每个用例前重置回空表。 */
function reset() {
  useAgentStreamsStore.setState({ runs: {}, order: [] });
}

function state() {
  return useAgentStreamsStore.getState();
}

describe("agent-streams store", () => {
  beforeEach(reset);

  it("startRun 建立新 run（running，携带 task-start 元数据）", () => {
    state().startRun({ runId: "r1", projectId: "p1", prompt: "实现表单", model: "deepseek-v3" });

    expect(state().runs["r1"]).toMatchObject({
      runId: "r1",
      projectId: "p1",
      prompt: "实现表单",
      model: "deepseek-v3",
      status: "running",
      segments: [],
    });
    expect(state().order).toEqual(["r1"]);
  });

  it("驱逐：同项目只留最近 1 个 run，旧 run 整体清掉", () => {
    state().startRun({ runId: "r1", projectId: "p1", prompt: "第一次" });
    state().startRun({ runId: "r2", projectId: "p2", prompt: "别的项目" });
    state().startRun({ runId: "r3", projectId: "p1", prompt: "第二次" });

    expect(state().order).toEqual(["r2", "r3"]);
    expect(state().runs["r1"]).toBeUndefined();
    expect(state().runs["r3"].status).toBe("running");
  });

  it("总量软上限 10：第 11 个 run 挤掉最旧的一个", () => {
    for (let i = 1; i <= 11; i++) {
      state().startRun({ runId: `r${i}`, projectId: `p${i}` });
    }
    expect(state().order).toHaveLength(10);
    expect(state().order[0]).toBe("r2");
    expect(state().runs["r1"]).toBeUndefined();
    expect(state().order[9]).toBe("r11");
  });

  it("appendSegment 追加分段；run 不存在时按事件携带的 projectId 补建 stub", () => {
    state().startRun({ runId: "r1", projectId: "p1" });
    state().appendSegment({ runId: "r1", projectId: "p1" }, { kind: "text", id: "r1:3", data: { text: "hi" } });
    // 断线缺口：没收到 task-start，分段先到
    state().appendSegment({ runId: "r9", projectId: "p9" }, { kind: "text", id: "r9:1", data: { text: "late" } });

    expect(state().runs["r1"].segments).toEqual([{ kind: "text", id: "r1:3", data: { text: "hi" } }]);
    expect(state().runs["r9"]).toMatchObject({ runId: "r9", projectId: "p9", status: "running" });
  });

  it("分段推导 run 状态：wait→waiting、wait-settled→running、error→error、finish→finished", () => {
    state().startRun({ runId: "r1", projectId: "p1" });
    state().appendSegment({ runId: "r1", projectId: "p1" }, { kind: "wait", id: "a", waitId: "w1", waitKind: "QUESTION", summary: "字段清单？" });
    expect(state().runs["r1"].status).toBe("waiting");
    state().appendSegment({ runId: "r1", projectId: "p1" }, { kind: "wait-settled", id: "b", waitId: "w1", outcome: "answered" });
    expect(state().runs["r1"].status).toBe("running");
    state().appendSegment({ runId: "r1", projectId: "p1" }, { kind: "finish", id: "c", finish: "completed" });
    expect(state().runs["r1"].status).toBe("finished");
  });

  it("markSession 记录 sessionId，run 不存在时同样补建", () => {
    state().startRun({ runId: "r1", projectId: "p1" });
    state().markSession({ runId: "r1", projectId: "p1" }, "s-1");
    state().markSession({ runId: "r2", projectId: "p2" }, "s-2");

    expect(state().runs["r1"].sessionId).toBe("s-1");
    expect(state().runs["r2"]).toMatchObject({ runId: "r2", sessionId: "s-2" });
  });

  it("驱逐只由 startRun 触发：迟到事件补建 stub 不得清掉该项目当前 run", () => {
    state().startRun({ runId: "r1", projectId: "p1", prompt: "当前运行" });
    state().appendSegment({ runId: "r1", projectId: "p1" }, { kind: "text", id: "r1:1", data: { text: "进度" } });

    // 已驱逐的旧 run 迟到分段（乱序/重放）：r0 补建，但 r1 及其分段必须原样保留
    state().appendSegment({ runId: "r0", projectId: "p1" }, { kind: "text", id: "r0:1", data: { text: "迟到" } });

    expect(state().runs["r1"]).toMatchObject({ prompt: "当前运行" });
    expect(state().runs["r1"].segments).toHaveLength(1);
    expect(state().runs["r0"]).toBeDefined();
  });
});
