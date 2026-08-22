"use client";

import Link from "next/link";
import { useState } from "react";

import { JourneyBreadcrumb } from "@/components/main-chain/journey-views";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectJourney } from "@/hooks/use-project";
import { errorText } from "@/lib/api/api-error";

import { WorkbenchMainPanel } from "./main-panel";
import { WorkbenchRightPanel } from "./right-panel";

/**
 * 用户工作台（spec 0002 §4 需求端配置）· #20 最小形态：顶栏（项目名 + 环节
 * 徽章 + 六步面包屑）+ 主面板 tabs（文档 / 任务 / Bug，#22）+ 右栏（项目信息/
 * 旅程/用量/想法池）。左 Agent 对话区、预览 tab 与 resizable 三栏框架随 #21 壳
 * 落位后并入。
 */
export function ProjectWorkbenchView({ projectId }: { projectId: string }) {
  const { data: detail, isPending, isError, error, refetch, steps, current } =
    useProjectJourney(projectId);
  const [rightOpen, setRightOpen] = useState(true);

  const waiting = detail?.gate?.ready === true;

  if (isError) {
    return (
      <SidebarInset className="flex h-svh min-h-0 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger className="size-7" />
        </header>
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
          <p>{errorText(error, "项目加载失败")}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              重试
            </Button>
            <Button variant="ghost" size="sm" render={<Link href="/projects" />}>
              返回项目列表
            </Button>
          </div>
        </div>
      </SidebarInset>
    );
  }

  return (
    <SidebarInset className="flex h-svh min-h-0 flex-col">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger className="size-7" />
        {isPending ? (
          <Skeleton className="h-5 w-32" />
        ) : (
          <span className="truncate text-sm font-semibold">
            {detail?.name || "未命名项目"}
          </span>
        )}
        {waiting ? (
          <Badge className="h-5 bg-amber-500 text-amber-950 hover:bg-amber-500">
            {current?.label ?? detail?.stageLabel} · 等你
          </Badge>
        ) : (
          current && <Badge variant="secondary" className="h-5">{current.label}</Badge>
        )}
        <JourneyBreadcrumb steps={steps} className="mx-2 hidden lg:flex" />
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <WorkbenchMainPanel
            projectId={projectId}
            rightOpen={rightOpen}
            onToggleRight={() => setRightOpen((v) => !v)}
          />
        </div>
        {rightOpen && (
          <aside className="hidden w-80 shrink-0 border-l md:block">
            <WorkbenchRightPanel projectId={projectId} />
          </aside>
        )}
      </div>
    </SidebarInset>
  );
}
