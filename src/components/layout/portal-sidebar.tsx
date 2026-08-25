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

/** 场景菜单分组：label 可省（需求端两项无分组标签，issue #49）。 */
export type PortalNavGroup = { label?: string; items: PortalNavItem[] };

export type PortalSidebarProps = {
  /** 当前门户名（切换器标注当前项）。 */
  portal: string;
  groups: PortalNavGroup[];
};

/** v1 三门户（CONTEXT「门户」）：切换 = 菜单 + 落地页一起换（spec 0003 §1），href 即各门户落地页。 */
const PORTALS = [
  { name: "需求端", href: "/" },
  { name: "开发平台", href: "/dev" },
  { name: "任务平台", href: "/opc" },
] as const;

/**
 * active 态 = 全部菜单项 href 的最长前缀匹配（pathname 命中多条前缀时只有最长者
 * 高亮——门户落地页 /opc 与子页 /opc/todos 不再双亮）。
 */
function useActiveKey(groups: PortalSidebarProps["groups"]) {
  const pathname = usePathname();
  const items = groups.flatMap((group) => group.items);
  let best: PortalNavItem | null = null;
  for (const item of items) {
    const matched = pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (matched && (best === null || item.href.length > best.href.length)) {
      best = item;
    }
  }
  return best?.key ?? null;
}

export function PortalSidebar({ portal, groups }: PortalSidebarProps) {
  const activeKey = useActiveKey(groups);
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
            <SidebarGroup key={group.label ?? group.items[0]?.key ?? "group"}>
              {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarNavItem key={item.key} item={item} active={item.key === activeKey} />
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
            {/* 两个独立触发器（UserMenu/ModeToggle 各自是按钮），不能裹进
                SidebarMenuButton——button 套 button 是非法嵌套，hydration 必炸。 */}
            <div className="flex items-center gap-1 px-1 text-muted-foreground group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-0">
              <UserMenu />
              <ModeToggle />
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function SidebarNavItem({ item, active }: { item: PortalNavItem; active: boolean }) {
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
