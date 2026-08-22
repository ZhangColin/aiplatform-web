"use client";

import { BookMarked, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSseStatus } from "@/lib/sse/provider";
import {
  latestProjectRun,
  useAgentStreamsStore,
  type AgentRun,
  type AgentStreamSegment,
} from "@/lib/store/agent-streams";
import type { SseStatus } from "@/lib/store/sse-status";
import { cn } from "@/lib/utils";

/**
 * 主面板「直播」tab（spec 0001 §4.2 最小落码，issue #23）：知识命中区块 +
 * 连接状态小指示 + run 状态行占位。其余分段（text / tool / patch…）的全量
 * 直播画面归后续对接 issue；tab 切换不丢状态——分段存于 streams store，
 * 本组件只读（桥是唯一写入方）。
 *
 * 知识命中卡词汇口径 = CONTEXT.md「知识命中（Knowledge Hit）」；来源项目名
 * 必须显示（跨项目命中是特性：「平台越做越强」的全局记忆，A5 §3）。
 */

type KnowledgeSegment = Extract<AgentStreamSegment, { kind: "knowledge" }>;
type KnowledgeItem = KnowledgeSegment["items"][number];
type RoleSegment = Extract<AgentStreamSegment, { kind: "role" }>;

/** 五类沉淀的徽标口径（A5：ARTIFACT / QA / FEEDBACK / TEST_REPORT / BUG）；名外 kind 原样兜底。 */
const KIND_META: Record<string, { label: string; className: string }> = {
  ARTIFACT: {
    label: "阶段产物",
    className: "border-blue-500/40 text-blue-700 dark:text-blue-300",
  },
  QA: {
    label: "问答",
    className: "border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
  },
  FEEDBACK: {
    label: "门反馈",
    className: "border-amber-500/40 text-amber-700 dark:text-amber-300",
  },
  TEST_REPORT: {
    label: "测试报告",
    className: "border-violet-500/40 text-violet-700 dark:text-violet-300",
  },
  BUG: {
    label: "Bug",
    className: "border-red-500/40 text-red-700 dark:text-red-300",
  },
};

/** 片段折叠阈值：超过约两行才给「展开」钮（免 DOM 测量的粗略口径）。 */
const SNIPPET_EXPAND_THRESHOLD = 80;

export function LivePanel({ projectId }: { projectId: string }) {
  const status = useSseStatus("agent");
  const run = useAgentStreamsStore((s) => latestProjectRun(s, projectId));
  const knowledgeSegments =
    run?.segments.filter((s): s is KnowledgeSegment => s.kind === "knowledge") ?? [];

  return (
    <ScrollArea className="h-full min-h-0">
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <header className="flex items-start justify-between gap-2 border-b pb-3">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">直播</h2>
            <p className="text-xs text-muted-foreground">
              智能体干活的实时画面；知识命中会出现在这里
            </p>
          </div>
          <ConnectionIndicator status={status} />
        </header>

        {run ? (
          <p className="text-xs text-muted-foreground">{runStatusLine(run)}</p>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            智能体开始干活后，执行过程会实时出现在这里
          </p>
        )}

        {knowledgeSegments.map((segment) => (
          <KnowledgeHitsBlock key={segment.id} segment={segment} />
        ))}
      </div>
    </ScrollArea>
  );
}

/** 连接状态小指示（ADR 0003 呈现最小化：仅工作台 agent 流区给指示，通知通道静默）。 */
function ConnectionIndicator({ status }: { status: SseStatus }) {
  const meta = {
    connected: { dot: "bg-emerald-500", text: "已连接" },
    connecting: { dot: "animate-pulse bg-amber-500", text: "连接中" },
    offline: { dot: "animate-pulse bg-red-500", text: "已断开 · 重连中" },
  }[status];
  return (
    <span className="flex shrink-0 items-center gap-1.5 pt-1 text-xs text-muted-foreground">
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.text}
    </span>
  );
}

/** run 状态行：其余分段的最小占位（全量舞台时间线归后续 issue）。 */
function runStatusLine(run: AgentRun): string {
  const role = run.segments.findLast((s): s is RoleSegment => s.kind === "role");
  const who = role ? `${role.roleLabel} · ` : "";
  switch (run.status) {
    case "running":
      return `${who}运行中`;
    case "waiting":
      return `${who}运行暂停 · 有事项待处理`;
    case "finished":
      return "本次运行已结束";
    case "error":
      return "运行出错";
  }
}

/** 知识命中横幅（spec 0001 §5 元素：来源 + 所属项目 + chunk 摘要两行；双卡网格）。 */
function KnowledgeHitsBlock({ segment }: { segment: KnowledgeSegment }) {
  return (
    <section className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-medium text-indigo-700 dark:text-indigo-300">
        <BookMarked className="size-4" />
        沉淀助手 · 知识命中 {segment.items.length} 条历史沉淀
      </p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {segment.items.map((item, i) => (
          <KnowledgeHitCard key={i} item={item} />
        ))}
      </ul>
    </section>
  );
}

function KnowledgeHitCard({ item }: { item: KnowledgeItem }) {
  const [expanded, setExpanded] = useState(false);
  const meta = KIND_META[item.kind];
  const snippet = item.snippet ?? "";

  return (
    <li className="rounded-md bg-background/70 p-2.5 text-xs">
      <p className="flex items-center gap-1.5">
        <Badge variant="outline" className={cn("shrink-0", meta?.className)}>
          {meta?.label ?? item.kind}
        </Badge>
        <span className="truncate font-medium">{item.title}</span>
        <span className="ml-auto shrink-0 text-muted-foreground">{item.projectName}</span>
      </p>
      {snippet && (
        <>
          <p
            className={cn(
              "mt-1 whitespace-pre-line text-muted-foreground",
              !expanded && "line-clamp-2",
            )}
          >
            {snippet}
          </p>
          {snippet.length > SNIPPET_EXPAND_THRESHOLD && (
            <Button
              variant="link"
              size="xs"
              onClick={() => setExpanded((v) => !v)}
              className="mt-0.5 h-auto px-0 text-indigo-600 dark:text-indigo-400"
            >
              {expanded ? (
                <>
                  收起 <ChevronUp />
                </>
              ) : (
                <>
                  展开 <ChevronDown />
                </>
              )}
            </Button>
          )}
        </>
      )}
    </li>
  );
}
