import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/keys";
import type { components } from "@/lib/api/schema";

/**
 * 用量简版（issue #20，spec 0002 §4）：`total` + `byRole` + `byModel`，五档
 * token 数；金额与按期聚合随后端 #29。右栏挂载即拉，无独立失效触发。
 */

type ProjectUsageResponse = components["schemas"]["ProjectUsageResponse"];

/** 消费口径：分组缺省归空序列（后端字段全可缺）。 */
export type ProjectUsage = {
  total?: components["schemas"]["TokenUsage"];
  byModel: components["schemas"]["ModelUsage"][];
  byRole: components["schemas"]["RoleUsage"][];
};

export function useProjectUsage(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.usage(projectId ?? ""),
    queryFn: ({ signal }) =>
      api
        .get<ProjectUsageResponse>(`/projects/${projectId}/usage`, { signal })
        .then(
          (raw): ProjectUsage => ({
            total: raw.total,
            byModel: raw.byModel ?? [],
            byRole: raw.byRole ?? [],
          }),
        ),
    enabled: projectId !== undefined,
  });
}
