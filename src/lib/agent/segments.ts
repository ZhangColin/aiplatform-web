/**
 * agent 流分段 → 呈现字段的防御式收窄（issue #40，spec 0001 §4.1）。
 *
 * 透传分段的 `data` 为引擎 part 原样（opencode `{type, text|tool|state…}`，SSE 事件
 * 清单标「初版」、形状未锁死）。故只做收窄不建假字段：命中即取、缺字段给空/兜底，
 * Feed 兜底呈现不崩。纯函数，输入 unknown，不依赖 store 类型。
 */

export type ToolStatus = "running" | "done";

export type ToolSegmentView = {
  name: string;
  arg: string;
  status: ToolStatus;
};

export type PatchSegmentView = {
  path: string;
  added: number;
  removed: number;
  summary: string;
};

/** text / reasoning 段 → 文本。data = opencode part（`{type, text}`）或裸字符串。 */
export function segmentText(data: unknown): string {
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if (typeof d.text === "string") return d.text;
    if (typeof d.content === "string") return d.content;
    if (typeof d.reasoning === "string") return d.reasoning;
  }
  return "";
}

/**
 * tool 段 → {name, arg, status}。opencode tool part 形状 = `{type, tool, state:{status,
 * input}}`；status pending/running 归「进行中」，其余（completed/error/未知）归「已执行」。
 */
export function segmentTool(data: unknown): ToolSegmentView {
  const d = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const state = (d.state && typeof d.state === "object" ? d.state : {}) as Record<string, unknown>;
  const statusRaw = d.status ?? state.status;
  const status: ToolStatus =
    statusRaw === "running" || statusRaw === "pending" || statusRaw === "in_progress"
      ? "running"
      : "done";
  const name = typeof d.tool === "string" ? d.tool : typeof d.name === "string" ? d.name : "";
  return { name, arg: summarizeToolInput(state.input ?? d.input ?? d.arg), status };
}

/** tool 入参 → 单行文本（对象 JSON 序列化，Feed 侧再做截断）。 */
function summarizeToolInput(input: unknown): string {
  if (input == null) return "";
  if (typeof input === "string") return input;
  return JSON.stringify(input);
}

/**
 * patch 段 → {path, added, removed, summary}。shape 未锁死：path/diff/edits（SSE 清单
 * 初版）或 prototype 的 {file, added, removed, summary} 都收；增删行退化为 edits 数组
 * 计数、再退化为 0。
 */
export function segmentPatch(data: unknown): PatchSegmentView {
  const d = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const file = (d.file && typeof d.file === "object" ? d.file : {}) as Record<string, unknown>;
  const path = firstString(d.path, typeof d.file === "string" ? d.file : file.path);
  const summary = firstString(d.summary);
  const edits = Array.isArray(d.edits) ? d.edits : [];
  return {
    path,
    added: numberOr(d.added, editsOfKind(edits, "add")),
    removed: numberOr(d.removed, editsOfKind(edits, "remove")),
    summary,
  };
}

function firstString(...values: unknown[]): string {
  for (const v of values) if (typeof v === "string") return v;
  return "";
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** edits 数组里 type 命中（add/remove）的条目数，作增删行的退化估计。 */
function editsOfKind(edits: unknown[], kind: string): number {
  return edits.filter(
    (e) => e && typeof e === "object" && (e as Record<string, unknown>).type === kind,
  ).length;
}
