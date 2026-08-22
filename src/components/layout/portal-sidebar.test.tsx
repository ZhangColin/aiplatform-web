import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SidebarProvider } from "@/components/ui/sidebar";

import { PortalSidebar } from "./portal-sidebar";

// active 态推导与本测试无关
vi.mock("next/navigation", () => ({ usePathname: () => "/dev/members" }));

// UserMenu / ModeToggle 的渲染契约 = 各自产出一个触发 <button>（真实实现即如此）。
// 桩掉以避免拉入 query client / theme provider，同时保留本测试要锁的嵌套模式。
vi.mock("@/components/user-menu", () => ({
  UserMenu: () => <button data-testid="user-menu">用户</button>,
}));
vi.mock("@/components/mode-toggle", () => ({
  ModeToggle: () => <button data-testid="mode-toggle">主题</button>,
}));

/** 任何 <button> 不得出现在另一个 <button> 内（非法嵌套 → 浏览器修正 DOM → hydration 必炸）。 */
function assertNoNestedButton(html: string) {
  let depth = 0;
  for (const m of html.matchAll(/<\/?button\b[^>]*>/g)) {
    if (m[0].startsWith("</")) {
      depth -= 1;
    } else {
      depth += 1;
      expect(
        depth,
        `<button> 嵌套在另一个 <button> 内: …${html.slice(Math.max(0, (m.index ?? 0) - 160), (m.index ?? 0) + 60)}…`,
      ).toBeLessThanOrEqual(1);
    }
  }
}

describe("PortalSidebar", () => {
  it("footer 不出现 button 嵌套（hydration 回归：UserMenu/ModeToggle 均为触发按钮）", () => {
    const html = renderToStaticMarkup(
      <SidebarProvider>
        <PortalSidebar
          portal="开发平台"
          groups={[
            {
              label: "平台",
              items: [{ key: "members", label: "成员", href: "/dev/members" }],
            },
          ]}
        />
      </SidebarProvider>,
    );
    assertNoNestedButton(html);
  });
});
