"use client";

import { useRef } from "react";

import { buildTaskCommand } from "@/lib/agent/task-command";
import { GateCard, type GateCardCopy } from "@/components/main-chain/gate-card";
import { userGateCopy, type UserGateCopy } from "@/lib/main-chain/gate-copy";
import {
  latestProjectRun,
  useAgentStreamsStore,
} from "@/lib/store/agent-streams";
import { useProjectJourney } from "@/hooks/use-project";

import { ScrollArea } from "@/components/ui/scroll-area";

import type { ChatFocus } from "./chat-mode";
import { MessageFeed } from "./message-feed";
import { PromptComposer } from "./prompt-composer";
import { useScrollFocusOnce } from "./scroll-focus";

/**
 * 顾问对话（spec 0002 §4，issue #43）：需求端单模式 Agent 区——顾问消息流 + 门卡
 * 嵌流底（三扇门禁词口径，验收门走专门验收动作）+ 底部补充需求输入。消息流复用
 * 开发平台同一读口（streams store），差异只在下任务 vs 补充需求输入、门卡文案。
 * 深链聚焦（issue #49，同 ChatMode「只滚一次」语义）：wait → 流内等待胶囊
 * （`data-wait-id`）、gate → 流底门卡（`data-focus-gate`）。
 */

/** 用户侧门卡文案（禁词红线，spec 0002 §5）：门名 → GateCard copy 的翻译收口。 */
function advisorGateCardCopy(gate: UserGateCopy): Partial<GateCardCopy> {
  const recipient = gate.label === "验收" ? "团队" : "顾问";
  return {
    title: "需要你拍板",
    heading: gate.waiting,
    showActor: false,
    lockedHint: "还没准备好，暂不能操作",
    approveLabel: gate.approve,
    rejectToggleLabel: gate.reject,
    rejectPlaceholder: `意见（必填），将原样转给${recipient}`,
    rejectSubmitLabel: "提交",
    cancelLabel: "先不提了",
    approvedToast: gate.label === "验收" ? "已验收" : "已确认",
    rejectedToast: `意见已转给${recipient}`,
    footer: "确认后继续推进；想调整的地方提出来，会改好后再请你确认。",
  };
}

export function AdvisorChat({
  projectId,
  focus,
}: {
  projectId: string;
  focus?: ChatFocus;
}) {
  const run = useAgentStreamsStore((s) => latestProjectRun(s, projectId));
  const { data: detail, current } = useProjectJourney(projectId);
  const gateCopy = userGateCopy(current?.gateLabel);

  // 深链聚焦「只滚一次」（useScrollFocusOnce，与对话模式共用）：等待胶囊在流内、
  // 门卡在流底，随 run 分段 / 详情就绪自然挂载。
  const feedRef = useRef<HTMLDivElement>(null);
  useScrollFocusOnce(focus, feedRef);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-10 shrink-0 items-center gap-1 border-b px-2 text-sm font-medium">
        顾问对话
      </div>
      <div ref={feedRef} className="flex min-h-0 flex-1 flex-col">
        <ScrollArea className="min-h-0 flex-1">
          <MessageFeed
            run={run}
            empty={
              <>
                <p>把想做的事告诉顾问，顾问会陪你把需求聊清楚</p>
                <p className="text-xs text-muted-foreground/70">
                  聊清楚后做好原型请你确认，最后做好系统请你验收
                </p>
              </>
            }
            footer={
              // 双源判定：`detail.gate`（后端当前段确认门）+ `userGateCopy`（用户侧门名
              // 映射）。开发平台侧门（如「开发完成」）在用户视角折叠（spec 0002 §5 质检
              // 折叠），无用户门名即不嵌门卡——与开发平台右栏/流底的决策门有意分叉。
              detail?.gate && gateCopy ? (
                <div data-focus-gate={focus?.kind === "gate" ? "true" : undefined}>
                  <GateCard
                    projectId={projectId}
                    stageLabel={gateCopy.label}
                    gate={detail.gate}
                    copy={advisorGateCardCopy(gateCopy)}
                  />
                </div>
              ) : null
            }
          />
        </ScrollArea>
      </div>
      <div className="border-t bg-background p-3">
        <PromptComposer
          projectId={projectId}
          placeholder="补充需求或提问，想改的地方请具体说明…（Enter 发送）"
          errorLabel="发送失败"
          buildCommand={buildTaskCommand}
        />
      </div>
    </div>
  );
}
