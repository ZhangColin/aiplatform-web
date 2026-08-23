"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { WorkbenchView } from "@/components/workbench/workbench-view";
import { parseWorkbenchDeepLink } from "@/lib/todos/deep-link";

/**
 * 开发平台工作台（spec 0001 §3）：Agent 区三模式 tab（对话 / 直播 / 待处理）。
 * 消费待办深链（issue #44）：`?wait=` / `?focus=` → 对话模式聚焦 / 主面板 tab。
 */
export default function DevProjectWorkbenchPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Suspense fallback={null}>
      <Inner projectId={id} />
    </Suspense>
  );
}

function Inner({ projectId }: { projectId: string }) {
  const searchParams = useSearchParams();
  const deepLink = parseWorkbenchDeepLink(searchParams);
  return <WorkbenchView projectId={projectId} variant="dev" deepLink={deepLink} />;
}
