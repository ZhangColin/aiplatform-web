import type { components } from "@/lib/api/schema";

/**
 * 用量简版（issue #20，spec 0002 §4）：五档 token 数——input / output /
 * cacheRead / cacheWrite / reasoning。金额与按期聚合随后端 #29，不在本版。
 */

export type TokenUsage = components["schemas"]["TokenUsage"];

export type TokenUsageKey = keyof TokenUsage;

/** 五档定义（呈现序）。 */
export const TOKEN_USAGE_ROWS = [
  { key: "input", label: "输入" },
  { key: "output", label: "输出" },
  { key: "cacheRead", label: "缓存读取" },
  { key: "cacheWrite", label: "缓存写入" },
  { key: "reasoning", label: "推理" },
] as const;

/** 单档取数：缺省归 0（后端字段全可缺）。 */
export function tokenCount(tokens: TokenUsage | undefined, key: TokenUsageKey): number {
  return tokens?.[key] ?? 0;
}

/** 五档合计。 */
export function usageTotalTokens(tokens: TokenUsage | undefined): number {
  return TOKEN_USAGE_ROWS.reduce((sum, row) => sum + tokenCount(tokens, row.key), 0);
}

const numberFormat = new Intl.NumberFormat("zh-CN");

/** token 数千分位展示。 */
export function formatTokenCount(value: number): string {
  return numberFormat.format(value);
}
