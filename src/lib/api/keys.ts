/**
 * Query key 工厂 —— SSE 事件 → invalidate 桥的核心资产（ADR 0002 / ADR 0003）。
 * 随端点增补，保持层级结构以支持粗 / 细粒度失效：
 *
 * ```ts
 * projects: {
 *   all: ["projects"] as const, // invalidate(["projects"]) 失效整域
 *   detail: (id: string) => ["projects", id] as const,
 * },
 * ```
 */
export const queryKeys = {
  /** 会话身份（spec 0004：staleTime Infinity，失效感知交给 401 全局出口）。 */
  me: ["me"] as const,
  /**
   * 以下域为 SSE 失效桥（src/lib/sse/bridge.ts）的粗粒度目标：键先于端点落位
   * （SSE 事件已开始到达），具体端点 query 随各对接 issue 增补挂到这些前缀下。
   */
  projects: {
    all: ["projects"] as const,
  },
  tasks: {
    all: ["tasks"] as const,
  },
} as const;
