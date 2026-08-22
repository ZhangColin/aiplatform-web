"use client";

import { ListChecks } from "lucide-react";
import type { ReactNode } from "react";

import { PortalSidebar, type PortalNavItem } from "@/components/layout/portal-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

/**
 * 任务平台（OPC）场景装配（spec 0003 §1/§2）：不见项目只见任务——平台组仅
 * 「我的任务」（落地页）。待办中心 2 型与任务 API 随 A4 到达后挂入（issue #21
 * 骨架壳：view=opc 恒空）。
 */

export function OpcPortalShell({ children }: { children: ReactNode }) {
  const platformItems: PortalNavItem[] = [
    { key: "my-tasks", label: "我的任务", icon: <ListChecks />, href: "/opc" },
  ];

  return (
    <SidebarProvider>
      <PortalSidebar portal="任务平台" groups={[{ label: "平台", items: platformItems }]} />
      {children}
    </SidebarProvider>
  );
}
