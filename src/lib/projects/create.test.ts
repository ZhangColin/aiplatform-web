import { describe, expect, it } from "vitest";

import { buildCreateProjectCommand } from "./create";

describe("一句话建项目载荷构造（issue #51：纯一句话，name = requirement 全文）", () => {
  it("载荷只含 name 与 requirement（name = 全文兜底），不含 type / engine", () => {
    const command = buildCreateProjectCommand({
      requirement: "给宠物医院做个在线预约的网站",
    });
    expect(command).toEqual({
      name: "给宠物医院做个在线预约的网站",
      requirement: "给宠物医院做个在线预约的网站",
    });
  });

  it("requirement trim 后入载荷（首尾空白不进 name / requirement）", () => {
    const command = buildCreateProjectCommand({ requirement: "  做个小程序  " });
    expect(command.requirement).toBe("做个小程序");
    expect(command.name).toBe("做个小程序");
  });

  it("长需求 name 不截断（红线：禁止截取派生项目名，aiplatform-server#39）", () => {
    const long = "给宠物医院做个在线预约的网站，要有医生排班、疫苗提醒和会员积分";
    const command = buildCreateProjectCommand({ requirement: long });
    expect(command.name).toBe(long);
    expect(command.name.length).toBe(long.length);
  });
});
