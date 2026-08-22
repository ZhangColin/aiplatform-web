"use client";

import { useParams } from "next/navigation";

import { TaskDetailView } from "@/components/opc-portal/task-detail-view";

/** 任务详情（spec 0003 §2.2，issue #22）：OPC 测试工作单页。 */
export default function TaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  return <TaskDetailView taskId={taskId} />;
}
