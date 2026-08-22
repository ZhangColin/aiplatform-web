"use client";

import { Bot, Inbox, MessageSquare, Radio } from "lucide-react";
import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { PanelPlaceholder } from "./panel-placeholder";

/**
 * Agent 区（通用层，spec 0001 §4）：同一任务的多副面孔。开发平台 = 三模式
 * tab（对话 / 直播 / 待处理）；需求端 = 顾问单对话模式（不显示直播 / 待处理，
 * spec 0002 §4）。#37 只落壳——三个 tab 骨架就位，内容占位，业务内容由后续票
 * （#40 对话 / #41 直播 / #44 待处理）填。
 */
export type AgentAreaVariant = "advisor" | "dev";

export function AgentArea({ variant }: { variant: AgentAreaVariant }) {
  if (variant === "advisor") {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <AgentAreaHeader>顾问对话</AgentAreaHeader>
        <PanelPlaceholder icon={<Bot />}>
          需求梳理问答卡与门卡会嵌在这里
        </PanelPlaceholder>
      </div>
    );
  }

  return (
    <Tabs defaultValue="chat" className="flex h-full min-h-0 flex-col">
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
        <PanelPlaceholder icon={<MessageSquare />}>
          下任务输入与消息流会出现在这里
        </PanelPlaceholder>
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
