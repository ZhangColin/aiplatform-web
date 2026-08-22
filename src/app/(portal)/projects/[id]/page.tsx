"use client";

import { useParams } from "next/navigation";

import { ProjectWorkbenchView } from "@/components/user-portal/workbench-view";

/** 项目详情 = 用户工作台（spec 0002 §3.3）；#20 落地右栏与文档页，壳随 #21 扩全。 */
export default function ProjectWorkbenchPage() {
  const { id } = useParams<{ id: string }>();
  return <ProjectWorkbenchView projectId={id} />;
}
