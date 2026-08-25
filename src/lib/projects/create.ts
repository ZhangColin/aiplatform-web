import type { components } from "@/lib/api/schema";

/**
 * 一句话建项目（issue #39 起，#51 收为纯一句话，spec 0002 §3.1 / #48）：
 * CreateProjectCommand 载荷构造的纯逻辑层。创建只有一句话——项目名由后端
 * LLM 取（aiplatform-server#39）、模板单链默认、引擎后台统一定，载荷不含
 * type 与 engine。过渡期 schema 的 name 仍必填，以 requirement 全文兜底
 * （红线：禁止任何截取派生项目名）；后端 #39 落地（name 转可选）后改为不传。
 */

export type CreateProjectCommand = components["schemas"]["CreateProjectCommand"];

/** 建项目响应（POST /api/projects → {project, runId, accepted}）。 */
export type ProjectCreatedResponse = components["schemas"]["ProjectCreatedResponse"];

export type CreateProjectInput = {
  requirement: string;
};

/**
 * 载荷构造：requirement trim 后必有；name 过渡期 = requirement 全文（不截取），
 * 不含 type / engine。
 */
export function buildCreateProjectCommand(input: CreateProjectInput): CreateProjectCommand {
  const requirement = input.requirement.trim();
  return { name: requirement, requirement };
}
