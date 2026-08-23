"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { JourneyBreadcrumb } from "@/components/main-chain/journey-views";
import { WorkbenchMainPanel } from "@/components/user-portal/main-panel";
import { WorkbenchRightPanel } from "@/components/user-portal/right-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectJourney } from "@/hooks/use-project";
import { errorText } from "@/lib/api/api-error";
import { useAgentStreamChannel } from "@/lib/sse/agent-channel";
import { useSseStatus } from "@/lib/sse/provider";

import { AgentArea, type AgentAreaVariant } from "./agent-area";
import { PanelPlaceholder } from "./panel-placeholder";
import { WorkbenchRunStatus, WorkbenchShell } from "./workbench-shell";

/**
 * 工作台装配（通用层 D 壳，spec 0001 §3 / issue #37）：左 Agent 区 + 中主面板
 * tabs（文档 / 任务 / Bug / 直播）+ 右呼出面板，三栏 resizable、右栏显式开关、
 * <lg 三页签退化、顶栏常驻 LIVE 计时。场景只决定 Agent 区形态（`variant`）与
 * 右栏内容：需求端 = 顾问单对话 + 项目信息；开发平台 = 三模式 + 阶段·任务面板。
 *
 * #23：本页是 agent 流通道首个挂载方（ADR 0003「工作台 mount 建连、unmount 即断」）；
 * 断流超 ~10s 发一次 toast（呈现最小化约定：恢复不刷屏）。
 */
export type WorkbenchVariant = AgentAreaVariant;

export function WorkbenchView({
  projectId,
  variant = "advisor",
}: {
  projectId: string;
  variant?: WorkbenchVariant;
}) {
  const { data: detail, isPending, isError, error, refetch, steps, current } =
    useProjectJourney(projectId);

  useAgentStreamChannel(projectId);
  const agentStatus = useSseStatus("agent");
  // 「断线」语义 = 连上过再掉线：通道从未连上（probe 慢 / 后端挂起时的初始
  // offline）不武装计时，免得对刚进页面的用户误报「已断开」。
  const wasConnected = useRef(false);
  useEffect(() => {
    if (agentStatus === "connected") {
      wasConnected.current = true;
      return;
    }
    if (agentStatus !== "offline" || !wasConnected.current) return;
    const timer = setTimeout(() => {
      toast.warning("直播连接已断开，正在自动重连", { id: "agent-channel-offline" });
    }, 10_000);
    return () => clearTimeout(timer);
  }, [agentStatus]);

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
            <Button
              variant="ghost"
              size="sm"
              render={<Link href={variant === "dev" ? "/dev" : "/projects"} />}
            >
              返回项目列表
            </Button>
          </div>
        </div>
      </SidebarInset>
    );
  }

  return (
    <WorkbenchShell
      header={
        <>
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
        </>
      }
      running={<WorkbenchRunStatus />}
      left={<AgentArea variant={variant} projectId={projectId} />}
      center={({ rightOpen, toggleRight }) => (
        <WorkbenchMainPanel
          projectId={projectId}
          rightOpen={rightOpen}
          onToggleRight={toggleRight}
        />
      )}
      right={
        variant === "dev" ? (
          <DevStageTaskPanel />
        ) : (
          <WorkbenchRightPanel projectId={projectId} />
        )
      }
      mobileTabs={variant === "dev" ? ["对话", "工作区", "阶段"] : ["对话", "工作区", "项目信息"]}
    />
  );
}

/**
 * 开发平台右栏（spec 0001 §3「阶段·任务面板」）：#37 只落壳占位——期步骤·决策门·
 * 测试任务的实际内容由 #43（门卡）/ #45（HITL 队列）等后续票填。
 */
function DevStageTaskPanel() {
  return (
    <PanelPlaceholder title="阶段 · 任务">
      期步骤、决策门与测试任务会出现在这里
    </PanelPlaceholder>
  );
}
