import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/keys";
import type { components } from "@/lib/api/schema";

/**
 * 引擎能力矩阵（issue #39 创建项目下拉源，spec 0002 §3.1）：GET /api/agent-engines
 * → EngineInfo[]（name / label / questionSupported / permissionSupported / note；
 * 显式注册表全量，换引擎 = 后端登记、前端自动出现新选项）。无 SSE 失效源——随
 * 页面进入 / 重连广谱失效刷新。
 */

type EngineInfo = components["schemas"]["EngineInfo"];

export function useAgentEngines() {
  return useQuery({
    queryKey: queryKeys.agentEngines,
    queryFn: ({ signal }) => api.get<EngineInfo[]>("/agent-engines", { signal }),
  });
}
