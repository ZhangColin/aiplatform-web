import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/keys";

/** /api/me 最小契约（A2 §3）。schema.d.ts 已就绪但该端点尚未进 swagger（A2 未落），后端补齐后切 schema.d.ts 类型。 */
export type Me = {
  accountId: string;
  displayName: string;
};

/**
 * 会话身份（spec 0004 §5）：staleTime Infinity——会话内不重拉，
 * 失效感知交给 401 全局出口（client.ts），此处不设 error 分支。
 */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => api.get<Me>("/me"),
    staleTime: Infinity,
  });
}
