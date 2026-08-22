"use client";

import { BugStatusBadge, SeverityBadge } from "@/components/tasks/task-badges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useProjectBugs } from "@/hooks/use-tasks";
import { errorText } from "@/lib/api/api-error";
import { byCreatedAtDesc } from "@/lib/tasks/task";
import { formatRelativeTime } from "@/lib/utils/time";

/**
 * dev Bug 面板（issue #22，spec 0003 §2.7）：项目详情页主面板「Bug」tab。
 * 三态行（待修复 / 已修复 / 复测通过）+ 严重级；fixRunId / fixNote 内容随后端
 * #27（字段占位，不深呈现）。实时性 = task-updated / 修复回填事件 → 桥失效。
 */
export function BugPanel({ projectId }: { projectId: string }) {
  const bugs = useProjectBugs(projectId);
  const items = byCreatedAtDesc(bugs.data ?? []);

  if (bugs.isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-2 p-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (bugs.isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-sm text-muted-foreground">
        <p>{errorText(bugs.error, "Bug 列表加载失败")}</p>
        <Button variant="outline" size="sm" onClick={() => void bugs.refetch()}>
          重试
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          暂无 Bug——测试提交的 Bug 确认后会出现在这里
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Bug</TableHead>
            <TableHead className="w-20">严重级</TableHead>
            <TableHead className="w-24">状态</TableHead>
            <TableHead className="w-28 text-right">提交时间</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((bug) => (
            <TableRow key={bug.bugId}>
              <TableCell>
                <p className="truncate font-medium">{bug.title || "未命名 Bug"}</p>
                {bug.description && (
                  <p className="truncate text-xs text-muted-foreground">{bug.description}</p>
                )}
              </TableCell>
              <TableCell>
                <SeverityBadge severity={bug.severity} severityName={bug.severityName} />
              </TableCell>
              <TableCell>
                <BugStatusBadge status={bug.status} statusName={bug.statusName} />
              </TableCell>
              <TableCell className="text-right text-xs text-muted-foreground">
                {formatRelativeTime(bug.createdAt) || "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
