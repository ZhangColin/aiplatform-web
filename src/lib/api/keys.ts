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
import type { TodoView } from "@/lib/todos/todo";

export const queryKeys = {
  /** 会话身份（spec 0004：staleTime Infinity，失效感知交给 401 全局出口）。 */
  me: ["me"] as const,
  /**
   * 以下域为 SSE 失效桥（src/lib/sse/bridge.ts）的粗粒度目标：键先于端点落位
   * （SSE 事件已开始到达），具体端点 query 随各对接 issue 增补挂到这些前缀下。
   */
  projects: {
    all: ["projects"] as const,
    /** 详情（含 stages[] 主链定义序列 + gate）。 */
    detail: (id: string) => ["projects", id] as const,
    /** 预览地址（挂 projects 域下，通知通道粗粒度失效天然覆盖点亮重拉）。 */
    preview: (id: string) => ["projects", id, "preview"] as const,
    /** 列表（过滤参数进 key；status 缺省 = all——同名参数是过滤视图非项目三态）。 */
    list: (status?: number) => ["projects", "list", status ?? "all"] as const,
    /** 想法池条目（新→旧）。 */
    demandPool: (id: string) => ["projects", id, "demand-pool"] as const,
    /** 用量简版（五档 token）。 */
    usage: (id: string) => ["projects", id, "usage"] as const,
  },
  tasks: {
    all: ["tasks"] as const,
  },
  /** 待办（issue #21）：SSE wait-raised / wait-settled / stage-changed 的失效目标。 */
  todos: {
    all: ["todos"] as const,
    /** 列表（view 进 key：dev=开发平台 / opc=任务平台）。 */
    list: (view: TodoView) => ["todos", "list", view] as const,
  },
} as const;
