"use client";

import { Inbox, Radio } from "lucide-react";
import type { ReactNode } from "react";

import { StageRejectionBanner } from "@/components/main-chain/rejection-banner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AdvisorChat } from "./advisor-chat";
import { ChatMode } from "./chat-mode";
import { PanelPlaceholder } from "./panel-placeholder";

/**
 * Agent 区（通用层，spec 0001 §4 / spec 0002 §4）：同一任务的多副面孔。开发平台
 * = 三模式 tab（对话 / 直播 / 待处理）；需求端 = 顾问单对话模式（无直播 / 待处理）。
 * 顶常驻驳回理由横幅（#43：StageRejectionBanner 消费 project-notices store，桥为
 * 唯一写入方），跨模式可见。#44 待处理、#45 HITL 队列仍占位。
 */
export type AgentAreaVariant = "advisor" | "dev";

export function AgentArea({ variant, projectId }: { variant: AgentAreaVariant; projectId: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StageRejectionBanner projectId={projectId} className="mx-2 mt-2 shrink-0" />
      {variant === "advisor" ? (
        <AdvisorChat projectId={projectId} />
      ) : (
        <DevAgentTabs projectId={projectId} />
      )}
    </div>
  );
}

function DevAgentTabs({ projectId }: { projectId: string }) {
  return (
    <Tabs defaultValue="chat" className="flex min-h-0 flex-1 flex-col">
      <AgentAreaHeader>
        <TabsList className="h-7">
          <TabsTrigger value="chat" className="text-xs">
            对话
          </TabsTrigger>
          <TabsTrigger value="live" className="text-xs">
            直播
          </TabsTrigger>
          <TabsTrigger value="todo" className="text-xs">
            待处理
          </TabsTrigger>
        </TabsList>
      </AgentAreaHeader>
      <TabsContent value="chat" className="min-h-0 flex-1">
        <ChatMode projectId={projectId} />
      </TabsContent>
      <TabsContent value="live" className="min-h-0 flex-1">
        <PanelPlaceholder icon={<Radio />}>
          agent 执行的舞台时间线会出现在这里
        </PanelPlaceholder>
      </TabsContent>
      <TabsContent value="todo" className="min-h-0 flex-1">
        <PanelPlaceholder icon={<Inbox />}>
          攒下的决策项队列会出现在这里
        </PanelPlaceholder>
      </TabsContent>
    </Tabs>
  );
}

function AgentAreaHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b px-2">
      {children}
    </div>
  );
}
