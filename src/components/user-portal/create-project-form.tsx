"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProject } from "@/hooks/use-create-project";
import { errorText } from "@/lib/api/api-error";
import { buildCreateProjectCommand } from "@/lib/projects/create";

/**
 * 一句话建项目表单（spec 0002 §3.1，issue #51 收为纯一句话）：渐变光晕卡式
 * 大输入 + 圆角发送钮，仅此一个输入框——项目名由后端 LLM 取、模板单链默认、
 * 引擎后台统一定，不出现用户不懂的概念。提交 POST /api/projects → 成功后
 * onCreated(projectId) 交给调用侧导航——需求端 /projects/[id]、开发平台
 * /dev/projects/[id]，同一形态两处入口。
 */

export function CreateProjectForm({
  onCreated,
  className,
}: {
  onCreated: (projectId: string) => void;
  className?: string;
}) {
  const requirementId = useId();

  const [requirement, setRequirement] = useState("");
  const createProject = useCreateProject();

  const canSubmit = requirement.trim().length > 0 && !createProject.isPending;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const command = buildCreateProjectCommand({ requirement });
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

          <div className="mt-2 flex items-center justify-end border-t pt-3">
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
