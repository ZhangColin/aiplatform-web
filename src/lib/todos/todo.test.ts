import { describe, expect, it } from "vitest";

import { normalizeTodo, todoHref, todoTypeMeta } from "./todo";

describe("normalizeTodo", () => {
  it("透传完整字段", () => {
    expect(
      normalizeTodo({
        type: "AGENT_WAIT",
        projectId: "123456",
        refId: "w789",
        title: "智能体等待答复",
        createdAt: "2026-08-22T02:15:33.123Z",
      }),
    ).toEqual({
      type: "AGENT_WAIT",
      projectId: "123456",
      refId: "w789",
      title: "智能体等待答复",
      createdAt: "2026-08-22T02:15:33.123Z",
    });
  });

  it("字段全缺：归一为空串不炸", () => {
    expect(normalizeTodo({})).toEqual({
      type: "",
      projectId: "",
      refId: "",
      title: "",
      createdAt: "",
    });
  });
});

describe("todoTypeMeta", () => {
  it("dev 两型有中文徽章文案", () => {
    expect(todoTypeMeta("AGENT_WAIT").label).toBe("等答复");
    expect(todoTypeMeta("GATE_PENDING").label).toBe("待拍板");
  });

  it("未知型（任务型随 A4）：回退 type 原文 + 中性 tone，不炸不丢", () => {
    expect(todoTypeMeta("TASK_NEW")).toEqual({ label: "TASK_NEW", tone: "default" });
  });
});

describe("todoHref", () => {
  it("两型 v1 都跳项目详情（AGENT_WAIT 工作区深链到功能点再定）", () => {
    expect(todoHref({ ...todo, type: "AGENT_WAIT" })).toBe("/projects/123456");
    expect(todoHref({ ...todo, type: "GATE_PENDING" })).toBe("/projects/123456");
  });

  it("projectId 缺失：返回 null 不导航", () => {
    expect(todoHref({ ...todo, projectId: "" })).toBeNull();
  });
});

const todo = normalizeTodo({
  type: "GATE_PENDING",
  projectId: "123456",
  refId: "123456",
  title: "「开发」门待拍板",
  createdAt: "2026-08-22T02:15:33.123Z",
});
