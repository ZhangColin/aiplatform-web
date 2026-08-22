import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AgentArea } from "./agent-area";

// Agent 区形态由场景配置（spec 0001 §4 / spec 0002 §4）：需求端顾问单对话、
// 开发平台三模式 tab。只断言 tab 骨架就位，内容占位由后续票填（#40/#41/#44）。
describe("AgentArea", () => {
  it("advisor 顾问单对话模式：只显示「顾问对话」，不出现直播 / 待处理", () => {
    const html = renderToStaticMarkup(<AgentArea variant="advisor" />);
    expect(html).toContain("顾问对话");
    expect(html).not.toContain("直播");
    expect(html).not.toContain("待处理");
  });

  it("dev 三模式 tab 骨架：对话 / 直播 / 待处理均就位", () => {
    const html = renderToStaticMarkup(<AgentArea variant="dev" />);
    expect(html).toContain("对话");
    expect(html).toContain("直播");
    expect(html).toContain("待处理");
  });
});
