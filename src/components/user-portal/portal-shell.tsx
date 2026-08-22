"use client";

import { LayoutGrid, FolderKanban } from "lucide-react";
import type { ReactNode } from "react";

import { PortalSidebar, type PortalNavItem } from "@/components/layout/portal-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useSidebarProjects } from "@/hooks/use-projects";

/**
 * 需求端场景装配（spec 0002 §1 场景层）：同一套通用层框架，本门户的菜单内容 =
 * 项目组（未归档项目）+ 平台组。「新建项目」首页（CC 框）落地后挂入平台组。
 */

export function UserPortalShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <PortalSidebar portal="需求端" groups={useUserPortalGroups()} />
      {children}
    </SidebarProvider>
  );
}

function useUserPortalGroups() {
  const projects = useSidebarProjects();

  const projectItems: PortalNavItem[] = projects.map((p) => ({
    key: p.id,
    label: p.name || "未命名项目",
    icon: <FolderKanban />,
    badge: p.stageLabel || undefined,
    href: `/projects/${p.id}`,
  }));

  const platformItems: PortalNavItem[] = [
    { key: "projects", label: "项目列表", icon: <LayoutGrid />, href: "/projects" },
  ];

  return [
    { label: "项目", items: projectItems },
    { label: "平台", items: platformItems },
  ];
}
