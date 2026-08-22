"use client";

import { useParams } from "next/navigation";

import { WorkbenchView } from "@/components/workbench/workbench-view";

/** 项目详情 = 需求端工作台（spec 0002 §3.3，顾问单对话模式）；三栏壳随 #37 落地。 */
export default function ProjectWorkbenchPage() {
  const { id } = useParams<{ id: string }>();
  return <WorkbenchView projectId={id} variant="advisor" />;
}
