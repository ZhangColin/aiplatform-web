import { describe, expect, it } from "vitest";

import {
  TOKEN_USAGE_ROWS,
  formatTokenCount,
  tokenCount,
  usageTotalTokens,
} from "./usage";

const tokens = {
  input: 1_000,
  output: 2_000,
  cacheRead: 3_000,
  cacheWrite: 400,
  reasoning: 50,
};

describe("用量五档（issue #20：input/output/cacheRead/cacheWrite/reasoning）", () => {
  it("五档定义有序且键与 TokenUsage 契约一致", () => {
    expect(TOKEN_USAGE_ROWS.map((r) => r.key)).toEqual([
      "input",
      "output",
      "cacheRead",
      "cacheWrite",
      "reasoning",
    ]);
  });

  it("tokenCount：缺省归 0（防御后端可缺字段）", () => {
    expect(tokenCount(tokens, "reasoning")).toBe(50);
    expect(tokenCount(undefined, "input")).toBe(0);
    expect(tokenCount({ input: 7 }, "output")).toBe(0);
  });

  it("usageTotalTokens：五档求和；undefined = 0", () => {
    expect(usageTotalTokens(tokens)).toBe(6_450);
    expect(usageTotalTokens(undefined)).toBe(0);
  });

  it("formatTokenCount：千分位", () => {
    expect(formatTokenCount(1_234_567)).toBe("1,234,567");
    expect(formatTokenCount(0)).toBe("0");
  });
});
