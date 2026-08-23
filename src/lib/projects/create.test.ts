import { describe, expect, it } from "vitest";

import {
  buildCreateProjectCommand,
  DEFAULT_ENGINE,
  DEFAULT_TYPE,
  deriveProjectName,
  PROJECT_TYPES,
} from "./create";

describe("一句话建项目载荷构造（issue #39：name / type / engine / requirement）", () => {
  it("name 留空从 requirement 派生（>12 字符截断前 12 + …），type / engine 取缺省不传", () => {
    const command = buildCreateProjectCommand({
      requirement: "给宠物医院做个在线预约的网站",
    });
    expect(command.name).toBe("给宠物医院做个在线预约的…");
    expect(command.requirement).toBe("给宠物医院做个在线预约的网站");
    expect(command.type).toBeUndefined();
    expect(command.engine).toBeUndefined();
  });

  it("显式 name（含首尾空白）优先，requirement trim", () => {
    const command = buildCreateProjectCommand({
      requirement: "  做个小程序  ",
      name: " 预约小程序 ",
    });
    expect(command.name).toBe("预约小程序");
    expect(command.requirement).toBe("做个小程序");
  });

  it("type：缺省（官网 1）不传，电商 2 随选随传", () => {
    expect(buildCreateProjectCommand({ requirement: "x", type: 1 })).not.toHaveProperty("type");
    expect(buildCreateProjectCommand({ requirement: "x", type: 2 })).toMatchObject({ type: 2 });
  });

  it("engine：缺省（opencode）/ 空不传，dsh 随选随传", () => {
    expect(buildCreateProjectCommand({ requirement: "x", engine: "opencode" })).not.toHaveProperty(
      "engine",
    );
    expect(buildCreateProjectCommand({ requirement: "x", engine: "" })).not.toHaveProperty(
      "engine",
    );
    expect(buildCreateProjectCommand({ requirement: "x", engine: "dsh" })).toMatchObject({
      engine: "dsh",
    });
  });

  it("类型模板硬编码 1 官网 / 2 电商；缺省 type=官网、engine=opencode", () => {
    expect(PROJECT_TYPES.map((t) => [t.value, t.label])).toEqual([
      [1, "官网"],
      [2, "电商"],
    ]);
    expect(DEFAULT_TYPE).toBe(1);
    expect(DEFAULT_ENGINE).toBe("opencode");
  });

  it("deriveProjectName：≤12 原样，>12 截断前 12 + …", () => {
    expect(deriveProjectName("短名字")).toBe("短名字");
    const twelve = "a".repeat(12);
    expect(deriveProjectName(twelve)).toBe(twelve);
    expect(deriveProjectName(`${twelve}bc`)).toBe(`${twelve}…`);
    expect(deriveProjectName("  带首尾空白  ")).toBe("带首尾空白");
  });
});
