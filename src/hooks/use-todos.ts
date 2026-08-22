import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/keys";
import { useSseFallbackPolling } from "@/lib/sse/provider";
import { normalizeTodo, type TodoItemResponse } from "@/lib/todos/todo";

/**
 * 待办列表（issue #21）：`view=dev|opc` 端点视角，非法 view 后端 400——前端
 * 只传合法字面量（类型即约束）。实时性：SSE 失效（wait-raised / wait-settled /
 * stage-changed）为主，15s 门控轮询兜底（列表类看通知通道，ADR 0003）。
 */

export type TodoView = "dev" | "opc";

export function useTodoList(view: TodoView) {
  const refetchInterval = useSseFallbackPolling("notification");
  return useQuery({
    queryKey: queryKeys.todos.list(view),
    queryFn: ({ signal }) =>
      api
        .get<TodoItemResponse[]>("/todos", { query: { view }, signal })
        .then((items) => (items ?? []).map(normalizeTodo)),
    refetchInterval,
  });
}
