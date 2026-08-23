"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { SidebarInset } from "@/components/ui/sidebar";
import { useSidebarProjects } from "@/hooks/use-projects";
import { recentProjects } from "@/lib/projects/list";

import { CreateProjectForm } from "./create-project-form";

/**
 * 需求端落地页 = 一句话 hero（spec 0002 §3.1，issue #39）：无页头 Trigger、
 * 整页居中 hero（标题 + 建项目表单）+ 下方「最近的项目」4 条 + 「查看全部」→
 * 项目列表页。提交建项目 → 直进该项目工作台（顾问单对话模式；工作台随 #37
 * 就绪、agent 流按 projectId 挂载，BA 首轮问答卡 / 门卡随对话模式票填）。
 */

export function CreateProjectHero() {
  const router = useRouter();
  // sidebar 项目列表 = 未归档口径（同列表页「全部」），「最近的项目」直接取其前 4。
  const recent = recentProjects(useSidebarProjects(), 4);

  return (
    <SidebarInset className="h-svh min-h-0 flex-col">
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16">
          <div className="w-full space-y-6 text-center">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                一句话，开始做出你想要的东西
              </h1>
              <p className="text-base text-muted-foreground">
                顾问陪你聊清楚需求，原型你确认，交付你验收——关键节点你拍板，其余交给团队。
              </p>
            </div>
            <CreateProjectForm
              className="mx-auto w-full max-w-xl text-left"
              onCreated={(id) => router.push(`/projects/${id}`)}
            />
          </div>

          {recent.length > 0 && (
            <div className="mt-14 w-full max-w-xl">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted-foreground">最近的项目</h2>
                <Button size="xs" variant="ghost" render={<Link href="/projects" />}>
                  查看全部 <ChevronRight className="size-3" />
                </Button>
              </div>
              <ul className="divide-y rounded-xl border">
                {recent.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => router.push(`/projects/${p.id}`)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {p.name || "未命名项目"}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {p.stageLabel || "进行中"}
                        </span>
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </SidebarInset>
  );
}
