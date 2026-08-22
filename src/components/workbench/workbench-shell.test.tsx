import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SidebarProvider } from "@/components/ui/sidebar";

import { RightPanelToggle, WorkbenchRunStatus, WorkbenchShell } from "./workbench-shell";

// 工作台 D 壳（spec 0001 §3）：顶栏常驻 LIVE 计时 + 终止、resizable 三栏、
// 右栏显式开关、<lg 三页签退化。只断言结构，栏宽 / 面板内容归场景插槽。
describe("WorkbenchShell", () => {
  it("顶栏常驻运行状态：LIVE 脉冲 + 计时 + 终止按钮（占位）", () => {
    const html = renderToStaticMarkup(<WorkbenchRunStatus />);
    expect(html).toContain("LIVE");
    expect(html).toContain("终止");
    expect(html).toContain("00:00");
  });

  it("三栏框架 + 右栏显式开关 + <lg 三页签一起就位", () => {
    const html = renderToStaticMarkup(
      <SidebarProvider>
        <WorkbenchShell
          header={<span>项目甲</span>}
          running={<WorkbenchRunStatus />}
          left={<span>Agent 区</span>}
          center={(api) => (
            <RightPanelToggle open={api.rightOpen} onClick={api.toggleRight} label="阶段面板" />
          )}
          right={<span>阶段·任务</span>}
          mobileTabs={["对话", "工作区", "阶段"]}
        />
      </SidebarProvider>,
    );

    // 三栏：resizable 面板组含三个 panel（左 Agent / 中主 / 右呼出）
    expect(html).toContain('data-slot="resizable-panel-group"');
    expect(html.match(/data-slot="resizable-panel"/g)).toHaveLength(3);
    // 右栏默认展开 → 开关钮为「收起」语义
    expect(html).toContain("收起阶段面板");
    // <lg 退化三页签
    expect(html).toContain("对话");
    expect(html).toContain("工作区");
    expect(html).toContain("阶段");
    // 三栏插槽内容都在
    expect(html).toContain("Agent 区");
    expect(html).toContain("阶段·任务");
  });
});
