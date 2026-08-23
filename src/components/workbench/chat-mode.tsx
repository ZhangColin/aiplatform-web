"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  BookMarked,
  Brain,
  Check,
  ChevronRight,
  CircleAlert,
  CircleStop,
  FilePen,
  FileSearch,
  Send,
  Terminal,
} from "lucide-react";

import { AGENT_ROLES, buildTaskCommand, roleByCode } from "@/lib/agent/task-command";
import { segmentPatch, segmentText, segmentTool } from "@/lib/agent/segments";
import { KnowledgeHitCard, type KnowledgeItem } from "@/components/agent/knowledge-hit";
import { errorText } from "@/lib/api/api-error";
import {
  latestProjectRun,
  useAgentStreamsStore,
  type AgentRun,
  type AgentStreamSegment,
} from "@/lib/store/agent-streams";
import { cn } from "@/lib/utils";
import { formatElapsed } from "@/lib/utils/time";
import { useDispatchTask } from "@/hooks/use-dispatch-task";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

/**
 * 对话模式（spec 0001 §4.1，issue #40）：消息流自上而下（系统胶囊 / 用户右泡 /
 * agent 段落 / 工具 chip / 思考折叠 / patch 摘要 / 知识命中卡）+ 底部运行条
 * （任务号 + 计时 + 终止占位）+ 下任务输入框（可选角色卡 1–6，缺省取阶段默认）。
 *
 * 消息流只读 streams store（桥唯一写入方），切 tab 不丢状态；HITL 卡与门卡的嵌流底
 * 容器位预留（内容由 HITL / 门拍板票落，此处仅占位）。运行条计时锚 = run.startedAt。
 */
export function ChatMode({ projectId }: { projectId: string }) {
  // 直播视图读口复用：该项目插入序最近的一个 run（#23）。返回引用稳定，run 内容
  // 变更（分段追加）时 store 替换 run 对象 → 自然触发本组件重渲染。
  const run = useAgentStreamsStore((s) => latestProjectRun(s, projectId));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ScrollArea className="min-h-0 flex-1">
        <MessageFeed run={run} />
      </ScrollArea>
      <div className="border-t bg-background p-3">
        {run && <RunningBar run={run} />}
        <TaskInput projectId={projectId} />
      </div>
    </div>
  );
}

// ── 消息流 ────────────────────────────────────────────────────────────────

function MessageFeed({ run }: { run: AgentRun | undefined }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const segmentCount = run?.segments.length ?? 0;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [segmentCount, run?.runId]);

  if (!run) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
        <p>给智能体下一条任务，消息流会在这里展开</p>
        <p className="text-xs text-muted-foreground/70">
          任务被接受后，执行过程实时回流（文本 / 工具 / 补丁 / 知识命中）
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4 pb-6">
      {/* 用户右泡（task-start 的 prompt） */}
      {run.prompt ? (
        <div className="flex justify-end">
          <div className="max-w-[85%] whitespace-pre-wrap rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground">
            {run.prompt}
          </div>
        </div>
      ) : null}

      {run.segments.map((segment) => (
        <SegmentView key={segment.id} segment={segment} />
      ))}

      {/*
       * HITL 卡与门卡的嵌流底容器位（spec 0001 §4.1）：问答卡 / 审批卡 / 门卡并列
       * 渲染在消息流底部。内容由 HITL / 门拍板票落，本票只预留位置——等待点当前以
       * `wait` 段胶囊形式在流内先行呈现。
       */}

      <div ref={bottomRef} />
    </div>
  );
}

function SegmentView({ segment }: { segment: AgentStreamSegment }) {
  switch (segment.kind) {
    case "role":
      return (
        <SystemCapsule>
          已分配角色 · <span className="font-medium">{segment.roleLabel}</span>
          <span className="opacity-70">（{segment.stage}）</span>
        </SystemCapsule>
      );
    case "knowledge":
      return <KnowledgeCard items={segment.items} />;
    case "text": {
      const text = segmentText(segment.data);
      return text ? <AgentParagraph text={text} /> : null;
    }
    case "reasoning": {
      const text = segmentText(segment.data);
      return text ? <ReasoningCollapse text={text} /> : null;
    }
    case "tool":
      return <ToolChip {...segmentTool(segment.data)} />;
    case "patch":
      return <PatchSummary {...segmentPatch(segment.data)} />;
    case "wait":
      return (
        <SystemCapsule className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">
          <CircleAlert className="size-3" /> 等待你的处理 · {segment.summary}
        </SystemCapsule>
      );
    case "wait-settled":
      return <SystemCapsule>等待点已处理 · {segment.outcome}</SystemCapsule>;
    case "error":
      return (
        <SystemCapsule className="border-destructive/40 bg-destructive/10 text-destructive">
          <CircleAlert className="size-3" /> {segment.message}
        </SystemCapsule>
      );
    case "finish":
      return <SystemCapsule>任务完成 · {segment.finish}</SystemCapsule>;
    case "step":
      // 步骤边界是直播模式的语义（§4.2），对话模式不呈现
      return null;
    case "passthrough":
      return <SystemCapsule>引擎事件 · {segment.type}</SystemCapsule>;
    default:
      return null;
  }
}

// ── 基础块 ────────────────────────────────────────────────────────────────

function SystemCapsule({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="flex justify-center">
      <Badge
        variant="secondary"
        className={cn("inline-flex max-w-full gap-1 font-normal", className)}
      >
        {children}
      </Badge>
    </div>
  );
}

function AgentParagraph({ text }: { text: string }) {
  return (
    <div className="max-w-[92%] whitespace-pre-wrap rounded-xl bg-muted px-3 py-2 text-sm leading-relaxed">
      {text}
    </div>
  );
}

function ReasoningCollapse({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex items-center gap-1.5 rounded-md px-1 py-0.5 text-xs text-muted-foreground hover:text-foreground">
        <Brain className="size-3.5" />
        思考过程
        <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="mt-1 whitespace-pre-wrap border-l-2 pl-3 text-xs leading-relaxed text-muted-foreground">
          {text}
        </p>
      </CollapsibleContent>
    </Collapsible>
  );
}

/** 工具 chip（进行中 spinner / 已执行 ✓，spec 0001 §5）。 */
function ToolChip({ name, arg, status }: { name: string; arg: string; status: "running" | "done" }) {
  const Icon = name === "bash" ? Terminal : name === "edit" ? FilePen : FileSearch;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs",
        status === "running"
          ? "border-primary/40 bg-primary/5 text-primary"
          : "border-border bg-muted/50 text-muted-foreground",
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      <span className="font-sans font-medium">{name}</span>
      {arg && <span className="max-w-56 truncate opacity-80">{arg}</span>}
      {status === "running" ? <Spinner className="size-3" /> : <Check className="size-3.5" />}
    </span>
  );
}

function PatchSummary({
  path,
  added,
  removed,
  summary,
}: {
  path: string;
  added: number;
  removed: number;
  summary: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2 font-mono text-xs">
      <div className="flex items-center gap-2">
        <FilePen className="size-3.5 text-muted-foreground" />
        <span className="font-sans">{path || "补丁"}</span>
        <span className="ml-auto font-sans text-emerald-600 dark:text-emerald-400">+{added}</span>
        <span className="font-sans text-red-600 dark:text-red-400">−{removed}</span>
      </div>
      {summary && <p className="mt-1 font-sans text-muted-foreground">{summary}</p>}
    </div>
  );
}

/** 知识命中卡容器（spec 0001 §5：来源 + 所属项目 + chunk 摘要；条目卡走共享 KnowledgeHitCard）。 */
function KnowledgeCard({ items }: { items: KnowledgeItem[] }) {
  return (
    <Card className="border-indigo-500/30 bg-indigo-500/5 py-2">
      <CardContent className="px-3">
        <p className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
          <BookMarked className="size-3.5" />
          平台知识命中（{items.length} 条 · 检索注入）
        </p>
        <ul className="mt-1.5 space-y-1.5">
          {items.map((item, i) => (
            <KnowledgeHitCard key={i} item={item} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ── 运行条 + 下任务输入 ────────────────────────────────────────────────────

/** 运行计时：锚 run.startedAt，finished/error 冻结；tick 归组件局部（UI 关注，非流状态）。 */
function useRunElapsed(run: AgentRun | undefined): number {
  const [now, setNow] = useState(() => Date.now());
  const ticking = run !== undefined && run.status !== "finished" && run.status !== "error";
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [run?.runId, ticking]);
  if (!run?.startedAt) return 0;
  return Math.max(0, Math.floor((now - run.startedAt) / 1000));
}

function RunningBar({ run }: { run: AgentRun }) {
  const elapsed = useRunElapsed(run);
  const finished = run.status === "finished";
  const failed = run.status === "error";

  return (
    <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
      {failed ? (
        <CircleAlert className="size-3.5 text-destructive" />
      ) : finished ? (
        <Check className="size-3.5 text-emerald-600" />
      ) : (
        <Spinner className="size-3.5 text-primary" />
      )}
      <span className="font-mono font-medium text-foreground">{run.runId}</span>
      <span className="font-mono tabular-nums">{formatElapsed(elapsed)}</span>
      {finished && <Badge variant="secondary" className="h-5">已完成</Badge>}
      {failed && <Badge variant="destructive" className="h-5">已出错</Badge>}
      {!finished && !failed && (
        <Button
          size="xs"
          variant="ghost"
          className="ml-auto h-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => toast.warning("终止功能待后端终止端点接入")}
        >
          <CircleStop className="size-3" /> 终止
        </Button>
      )}
    </div>
  );
}

/** 下任务输入框：prompt 必填；角色卡可选（缺省「阶段默认」= 不携带 role）。 */
function TaskInput({ projectId }: { projectId: string }) {
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState("default");
  const dispatch = useDispatchTask(projectId);

  function submit() {
    const prompt = draft.trim();
    if (!prompt) return;
    // 缺省语义：选「阶段默认」→ 省略 role；显式角色卡 → 经 roleByCode 校验后携带（词表外值不落到载荷）
    const selected = role === "default" ? undefined : roleByCode(Number(role))?.code;
    dispatch.mutate(buildTaskCommand(prompt, selected), {
      onSuccess: () => setDraft(""),
      onError: (err) => toast.error(errorText(err, "下任务失败")),
    });
  }

  return (
    <div className="flex items-end gap-2">
      <Textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="给智能体下任务…（Enter 发送，Shift+Enter 换行）"
        className="min-h-9 flex-1 resize-none"
      />
      <NativeSelect
        value={role}
        onChange={(e) => setRole(e.target.value)}
        aria-label="角色卡"
        className="w-32 shrink-0"
      >
        <NativeSelectOption value="default">阶段默认</NativeSelectOption>
        {AGENT_ROLES.map((r) => (
          <NativeSelectOption key={r.code} value={String(r.code)}>
            {r.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <Button size="icon" onClick={submit} disabled={!draft.trim() || dispatch.isPending}>
        <Send />
      </Button>
    </div>
  );
}
