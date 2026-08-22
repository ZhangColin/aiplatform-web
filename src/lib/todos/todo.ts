import type { components } from "@/lib/api/schema";

/**
 * 待办列表（issue #21，spec 0003 §3）：`GET /api/todos?view=dev|opc` 的计算式
 * 投影——view 是端点视角参数非待办属性（dev = 开发平台 / opc = 任务平台），
 * 任务型三款随 A4 到名册时此处扩 meta 即可。title 为后端生成的中性短文本，
 * 不含智能体产出内容。
 */

/** swagger TodoItemResponse 原始形状（字段全可缺）。 */
export type TodoItemResponse = components["schemas"]["TodoItemResponse"];

/** 端点视角：dev=开发平台 / opc=任务平台（非法 view 后端 400，前端只传合法字面量）。 */
export type TodoView = "dev" | "opc";

/** 列表消费口径（缺省字段防御归一）。 */
export type TodoItem = {
  /** 待办型：AGENT_WAIT=智能体等待答复/权限批准、GATE_PENDING=门待拍板（任务型随 A4）。 */
  type: string;
  /** TSID 十进制字符串，导航锚点。 */
  projectId: string;
  /** AGENT_WAIT=waitId、GATE_PENDING=projectId；深链形态到工作台功能点再定（spec 0003 §7）。 */
  refId: string;
  title: string;
  /** ISO Instant，源状态时刻（非拉取时刻）；后端已按新者在前排序。 */
  createdAt: string;
};

export function normalizeTodo(raw: TodoItemResponse): TodoItem {
  return {
    type: raw.type ?? "",
    projectId: raw.projectId ?? "",
    refId: raw.refId ?? "",
    title: raw.title ?? "",
    createdAt: raw.createdAt ?? "",
  };
}

/** 待办型呈现配置：徽章文案 + tone（amber=智能体侧等待、primary=主链门）。 */
export type TodoTypeMeta = {
  label: string;
  tone: "amber" | "primary" | "default";
};

const TODO_TYPE_META: Record<string, TodoTypeMeta> = {
  AGENT_WAIT: { label: "等答复", tone: "amber" },
  GATE_PENDING: { label: "待拍板", tone: "primary" },
};

/** 未知型（A4 任务型未上名册期间）：type 原文兜底呈现，不炸不丢。 */
export function todoTypeMeta(type: string): TodoTypeMeta {
  return TODO_TYPE_META[type] ?? { label: type, tone: "default" };
}

/**
 * 点击去向（spec 0003 §3）：v1 骨架两型均跳该项目详情（GATE_PENDING 的门按钮、
 * AGENT_WAIT 的等待点呈现都在详情/工作台侧）；projectId 缺失返回 null 不导航。
 */
export function todoHref(todo: TodoItem): string | null {
  return todo.projectId ? `/projects/${todo.projectId}` : null;
}
