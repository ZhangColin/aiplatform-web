"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAgentEngines } from "@/hooks/use-agent-engines";
import { useCreateProject } from "@/hooks/use-create-project";
import { errorText } from "@/lib/api/api-error";
import {
  buildCreateProjectCommand,
  DEFAULT_ENGINE,
  PROJECT_TYPES,
  type ProjectTypeValue,
} from "@/lib/projects/create";

/**
 * 一句话建项目表单（spec 0002 §3.1「CC 框复刻」，issue #39）：渐变光晕卡式大
 * 输入 + 项目名（可选）+ 类型模板下拉（1 官网 / 2 电商）+ 引擎下拉
 * （GET /api/agent-engines，加载中 / 空回落 opencode 保证缺省可用）+ 圆角发送
 * 钮。提交 POST /api/projects → 成功后 onCreated(projectId) 交给调用侧导航——
 * 需求端 /projects/[id]、开发平台 /dev/projects/[id]，同一形态两处入口。
 */

export function CreateProjectForm({
  onCreated,
  className,
}: {
  onCreated: (projectId: string) => void;
  className?: string;
}) {
  const requirementId = useId();
  const nameId = useId();
  const typeId = useId();
  const engineId = useId();

  const [requirement, setRequirement] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<ProjectTypeValue>(1);
  const [engine, setEngine] = useState<string>(DEFAULT_ENGINE);

  const engines = useAgentEngines();
  const createProject = useCreateProject();

  // 引擎下拉源：真实端点优先（过滤缺 name 的残项）；加载中 / 空时回落 opencode
  // （schema 缺省），缺省值可用。
  const engineOptions =
    (engines.data ?? [])
      .map((e) => ({ value: e.name ?? "", label: e.label || e.name || "" }))
      .filter((o) => o.value !== "") || [];
  const resolvedOptions =
    engineOptions.length > 0
      ? engineOptions
      : [{ value: DEFAULT_ENGINE, label: DEFAULT_ENGINE }];
  // 端点不含 opencode 时回落首项——避免受控 value 无匹配 option 造成「显示首项却
  // 照 opencode 提交」的错位。
  const selectedEngine = resolvedOptions.some((o) => o.value === engine)
    ? engine
    : (resolvedOptions[0]?.value ?? DEFAULT_ENGINE);

  const canSubmit = requirement.trim().length > 0 && !createProject.isPending;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const command = buildCreateProjectCommand({
      requirement,
      name,
      type,
      engine: selectedEngine,
    });
    createProject.mutate(command, {
      onSuccess: (result) => {
        const projectId = result.project?.id;
        if (!projectId) {
          toast.error("项目已创建，但未返回项目标识，请到项目列表查看");
          return;
        }
        onCreated(projectId);
      },
      onError: (error) => toast.error(errorText(error, "创建失败，请稍后重试")),
    });
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      <div className="group relative">
        {/* 渐变光晕：focus 加深（spec 0002 §3.1） */}
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-primary to-accent opacity-30 blur transition duration-500 group-focus-within:opacity-60" />
        <div className="relative rounded-xl border bg-card p-4 transition-all focus-within:ring-2 focus-within:ring-primary">
          <Label htmlFor={requirementId} className="sr-only">
            一句话描述
          </Label>
          <Textarea
            id={requirementId}
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="描述你想做的东西，例如：给宠物医院做个在线预约的网站"
            rows={3}
            className="min-h-20 resize-none border-0 bg-transparent px-2 py-2 text-base shadow-none ring-0 focus-visible:ring-0"
          />

          <div className="mt-2 flex flex-wrap items-center gap-2 border-t pt-3">
            <Label htmlFor={nameId} className="sr-only">
              项目名（可选）
            </Label>
            <Input
              id={nameId}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="项目名（可选，留空取一句话前几个字）"
              className="h-8 min-w-40 flex-1"
            />

            <Label htmlFor={typeId} className="sr-only">
              类型模板
            </Label>
            <NativeSelect
              id={typeId}
              value={String(type)}
              onChange={(e) => setType(Number(e.target.value) as ProjectTypeValue)}
              aria-label="类型模板"
            >
              {PROJECT_TYPES.map((t) => (
                <NativeSelectOption key={t.value} value={String(t.value)}>
                  {t.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>

            <Label htmlFor={engineId} className="sr-only">
              引擎
            </Label>
            <NativeSelect
              id={engineId}
              value={selectedEngine}
              onChange={(e) => setEngine(e.target.value)}
              disabled={engines.isPending}
              aria-label="引擎"
            >
              {resolvedOptions.map((opt) => (
                <NativeSelectOption key={opt.value} value={opt.value}>
                  {opt.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>

            <Button
              type="submit"
              size="icon"
              className="size-10 rounded-lg shadow-md"
              disabled={!canSubmit}
              aria-label="开始"
            >
              {createProject.isPending ? <Spinner /> : <ArrowRight className="size-5" />}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
