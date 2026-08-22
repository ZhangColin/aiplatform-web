import { describe, expect, it } from "vitest";

import {
  FILTER_STATUS,
  PROJECT_LIST_FILTERS,
  normalizeProjectSummary,
  visibleProjects,
  type ProjectSummary,
} from "./list";

describe("项目列表过滤（issue #20 四态）", () => {
  it("四态 → status 参数映射：全部不传，进行中 1 / 待处理 2 / 已归档 3；顺序即呈现序", () => {
    expect(FILTER_STATUS.all).toBeUndefined();
    expect(FILTER_STATUS.active).toBe(1);
    expect(FILTER_STATUS.pending).toBe(2);
    expect(FILTER_STATUS.archived).toBe(3);
    expect(PROJECT_LIST_FILTERS.map((f) => f.key)).toEqual([
      "all",
      "active",
      "pending",
      "archived",
    ]);
  });

  it("「全部」本地过滤已归档（防御后端 all 语义）；其余视图原样透传（服务端已按 status 过滤）", () => {
    const items: ProjectSummary[] = [
      summary({ id: "1", archived: false }),
      summary({ id: "2", archived: true }),
      summary({ id: "3" }), // archived 缺省 = 未归档
    ];
    expect(visibleProjects(items, "all").map((p) => p.id)).toEqual(["1", "3"]);
    expect(visibleProjects(items, "active")).toHaveLength(3);
    expect(visibleProjects(items, "pending")).toHaveLength(3);
    expect(visibleProjects(items, "archived")).toHaveLength(3);
  });

  it("normalize：缺省字段防御归一（id/name 必有、archived 缺省 false）", () => {
    expect(normalizeProjectSummary({ id: "p1" })).toMatchObject({
      id: "p1",
      name: "",
      stage: "",
      stageLabel: "",
      archived: false,
    });
    expect(
      normalizeProjectSummary({ id: "p2", name: "宠物医院官网", statusName: "开发中" }),
    ).toMatchObject({ id: "p2", name: "宠物医院官网", statusName: "开发中" });
  });
});

function summary(overrides: Partial<ProjectSummary>): ProjectSummary {
  return { id: "x", name: "x", stage: "", stageLabel: "", archived: false, ...overrides };
}
