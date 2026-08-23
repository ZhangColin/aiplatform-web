import { describe, expect, it } from "vitest";

import { segmentPatch, segmentText, segmentTool } from "./segments";

describe("segmentText（text / reasoning 段）", () => {
  it("opencode part {type, text} → 取 text", () => {
    expect(segmentText({ type: "text", text: "最终文本" })).toBe("最终文本");
    expect(segmentText({ type: "reasoning", text: "思考" })).toBe("思考");
  });

  it("裸字符串 / 缺字段 → 兜底空串", () => {
    expect(segmentText("直接字符串")).toBe("直接字符串");
    expect(segmentText({ type: "text" })).toBe("");
    expect(segmentText(null)).toBe("");
    expect(segmentText(undefined)).toBe("");
  });
});

describe("segmentTool（工具 chip）", () => {
  it("opencode tool part：name=工具名、arg=入参、status 由 state.status 收窄", () => {
    expect(
      segmentTool({ type: "tool", tool: "bash", state: { status: "running", input: { cmd: "pnpm build" } } }),
    ).toEqual({ name: "bash", arg: '{"cmd":"pnpm build"}', status: "running" });

    expect(segmentTool({ type: "tool", tool: "edit", state: { status: "completed", input: "Form.tsx" } })).toEqual({
      name: "edit",
      arg: "Form.tsx",
      status: "done",
    });
  });

  it("pending 归进行中；未知/缺字段归已执行并给空兜底", () => {
    expect(segmentTool({ tool: "read", state: { status: "pending" } }).status).toBe("running");
    expect(segmentTool({ tool: "read", state: { status: "error" } }).status).toBe("done");
    expect(segmentTool({})).toEqual({ name: "", arg: "", status: "done" });
  });
});

describe("segmentPatch（patch 摘要）", () => {
  it("显式 added/removed/summary 直取（prototype 形状）", () => {
    expect(
      segmentPatch({ file: "Form.tsx", added: 148, removed: 12, summary: "新增预约表单" }),
    ).toEqual({ path: "Form.tsx", added: 148, removed: 12, summary: "新增预约表单" });
  });

  it("path/diff/edits 形状：edits 计数退化增删行", () => {
    expect(
      segmentPatch({
        path: "src/a.ts",
        edits: [{ type: "add" }, { type: "add" }, { type: "remove" }],
      }),
    ).toEqual({ path: "src/a.ts", added: 2, removed: 1, summary: "" });
  });

  it("缺字段全兜底：空 path / 0 / 空 summary", () => {
    expect(segmentPatch({})).toEqual({ path: "", added: 0, removed: 0, summary: "" });
    expect(segmentPatch(null)).toEqual({ path: "", added: 0, removed: 0, summary: "" });
  });
});
