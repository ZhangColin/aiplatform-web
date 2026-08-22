"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ModeToggle } from "@/components/mode-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

/**
 * 主 Layout 的通用层实现（spec 0002 §1，同构参考 prototype/shared/shell.tsx）：
 * sidebar 框架（品牌位 + 门户切换 + 分组菜单 + footer）归通用层，菜单内容
 * （groups）归场景层配置。active 态由路由推导，href 项渲染为 Link。
 */

export type PortalNavItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
  badgeTone?: "amber" | "primary";
  href: string;
};

export type PortalSidebarProps = {
  /** 当前门户名（切换器标注当前项）。 */
  portal: string;
  groups: { label: string; items: PortalNavItem[] }[];
};

/** v1 三门户（CONTEXT「门户」）：切换 = 菜单 + 落地页一起换（spec 0003 §1），href 即各门户落地页。 */
const PORTALS = [
  { name: "需求端", href: "/" },
  { name: "开发平台", href: "/dev" },
  { name: "任务平台", href: "/opc" },
] as const;

function useIsActive(href: string) {
  const pathname = usePathname();
  return href === "/projects"
    ? pathname === "/projects"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function PortalSidebar({ portal, groups }: PortalSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="gap-2" />}>
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  AI
                </span>
                <span className="text-sm font-semibold">AI 开发平台</span>
                <span className="ml-auto text-[10px] text-muted-foreground">{portal} ▾</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {PORTALS.map((item) => (
                  <DropdownMenuItem
                    key={item.name}
                    disabled={item.name === portal}
                    render={item.name === portal ? undefined : <Link href={item.href} />}
                  >
                    {item.name}
                    {item.name === portal ? "（当前）" : ""}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) =>
          group.items.length === 0 ? null : (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarNavItem key={item.key} item={item} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ),
        )}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="sm" className="text-muted-foreground">
              <UserMenu />
              <ModeToggle />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function SidebarNavItem({ item }: { item: PortalNavItem }) {
  const active = useIsActive(item.href);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} tooltip={item.label} render={<Link href={item.href} />}>
        {item.icon}
        <span className="truncate">{item.label}</span>
        {item.badge && (
          <SidebarMenuBadge
            className={cn(
              item.badgeTone === "amber" && "bg-amber-500 text-amber-950",
              item.badgeTone === "primary" && "bg-primary/15 text-primary",
            )}
          >
            {item.badge}
          </SidebarMenuBadge>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

/** 非工作台页同壳（spec 0001 §2）：页头（Trigger + 标题）由各页自带。 */
export function PortalContent({ children }: { children: ReactNode }) {
  return (
    <SidebarInset className="h-svh min-h-0 flex-col">
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
    </SidebarInset>
  );
}
