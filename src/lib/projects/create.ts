import type { components } from "@/lib/api/schema";

/**
 * 一句话建项目（issue #39，spec 0002 §3.1）：CreateProjectCommand 载荷构造的
 * 纯逻辑层。项目名可选——留空时从 requirement 派生（截断 12 字符 + …，同原型
 * CC 框口径）；type 为硬编码模板选择（1 官网 / 2 电商）、engine 为字符串标识
 * （下拉源 = GET /api/agent-engines）。两者取缺省值时按 spec 0002 §6「提交枚举
 * 一律缺省不传」省略，交后端默认（type 缺省官网 / engine 缺省 opencode）。
 */

export type CreateProjectCommand = components["schemas"]["CreateProjectCommand"];

/** 建项目响应（POST /api/projects → {project, runId, accepted}）。 */
export type ProjectCreatedResponse = components["schemas"]["ProjectCreatedResponse"];

/** 类型模板（1 官网 / 2 电商，spec 0002 §3.1 硬编码口径，非端点）。 */
export const PROJECT_TYPES = [
  { value: 1, label: "官网" },
  { value: 2, label: "电商" },
] as const;

export type ProjectTypeValue = (typeof PROJECT_TYPES)[number]["value"];

/** 类型模板缺省值（1 官网——PROJECT_TYPES 首位，schema type 缺省）。 */
export const DEFAULT_TYPE: ProjectTypeValue = 1;

/** 引擎缺省值（schema：engine 缺省 opencode）。 */
export const DEFAULT_ENGINE = "opencode";

/** 项目名派生：留空时取 requirement 前 12 字符 + …（截断含中英文原样按字符数）。 */
export function deriveProjectName(requirement: string): string {
  const trimmed = requirement.trim();
  return trimmed.length > 12 ? `${trimmed.slice(0, 12)}…` : trimmed;
}

export type CreateProjectInput = {
  requirement: string;
  /** 可选：留空 / 纯空白从 requirement 派生。 */
  name?: string;
  /** 1 官网 / 2 电商。 */
  type?: ProjectTypeValue;
  engine?: string;
};

/**
 * 载荷构造：name（必有，缺则派生）/ requirement（trim 后必有）；type / engine
 * 取缺省值时省略（spec 0002 §6「提交枚举一律缺省不传」——后端默认官网 /
 * opencode），非缺省值随选随传。
 */
export function buildCreateProjectCommand(input: CreateProjectInput): CreateProjectCommand {
  const requirement = input.requirement.trim();
  const name = input.name?.trim() || deriveProjectName(requirement);
  const command: CreateProjectCommand = { name, requirement };
  if (input.type !== undefined && input.type !== DEFAULT_TYPE) command.type = input.type;
  if (input.engine && input.engine !== DEFAULT_ENGINE) command.engine = input.engine;
  return command;
}
