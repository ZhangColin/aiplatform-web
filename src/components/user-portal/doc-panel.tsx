"use client";

import { Download, PackageCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectJourney } from "@/hooks/use-project";

/**
 * 主面板「文档」tab 内容（spec 0002 §4，issue #20）：交付前 = PRD 占位
 * （数据源等后端产物接口，spec 0002 §7；2026-08-25 更名，原「需求纪要」）；
 * 已交付 = 交付说明 + 源码包下载。
 * 源码包是 binary 流——不走 ApiResponse 信封（ADR-0001 修订例外），直挂
 * `<a download>` 旁路薄 client 的统一解包，浏览器经同源 rewrite 真实下载。
 * tab 条与右栏开关归 main-panel.tsx（#22 主面板 tabs 化）。
 */
export function DocPanel({ projectId }: { projectId: string }) {
  const { data: detail, isPending, current } = useProjectJourney(projectId);
  const delivered = current?.terminal === true;

  return (
    <ScrollArea className="h-full min-h-0">
      {isPending ? (
        <div className="mx-auto max-w-2xl space-y-4 p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <article className="mx-auto max-w-2xl space-y-5 p-6 text-sm leading-relaxed">
          <header className="space-y-1 border-b pb-3">
            <h2 className="text-lg font-semibold">{delivered ? "交付说明" : "PRD"}</h2>
            <p className="text-xs text-muted-foreground">
              {delivered ? "交付物清单与下载" : "顾问整理 · 你确认过的都会记在这里"}
            </p>
          </header>
          {delivered ? (
            <div className="space-y-3">
              <p className="font-medium">你拿到的东西</p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                <li>源码包（tar.gz）：系统的全部代码，可交给任何团队继续维护</li>
              </ul>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  nativeButton={false}
                  render={
                    <a
                      href={`/api/projects/${projectId}/source-package`}
                      download={`${detail?.name || "项目"}.tar.gz`}
                    />
                  }
                >
                  <Download className="size-3.5" /> 下载源码包
                </Button>
              </div>
              <p className="flex items-center gap-1.5 pt-2 text-xs text-muted-foreground">
                <PackageCheck className="size-3.5" />
                想法池里记的新想法会留给下一期，随时可查。
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-muted-foreground">
                顾问正在陪你把想做的事聊清楚；整理好的 PRD 会出现在这里，确认后才开始制作。
              </p>
            </div>
          )}
        </article>
      )}
    </ScrollArea>
  );
}
