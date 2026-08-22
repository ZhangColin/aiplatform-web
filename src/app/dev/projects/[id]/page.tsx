"use client";

import { useParams } from "next/navigation";

import { WorkbenchView } from "@/components/workbench/workbench-view";

/** 开发平台工作台（spec 0001 §3）：Agent 区三模式 tab（对话 / 直播 / 待处理）。 */
export default function DevProjectWorkbenchPage() {
  const { id } = useParams<{ id: string }>();
  return <WorkbenchView projectId={id} variant="dev" />;
}
