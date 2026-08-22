"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useProjectUsage } from "@/hooks/use-project-usage";
import type { TokenUsage } from "@/lib/projects/usage";
import {
  TOKEN_USAGE_ROWS,
  formatTokenCount,
  tokenCount,
  usageTotalTokens,
} from "@/lib/projects/usage";

/**
 * 用量简版（spec 0002 §4，issue #20）：total + byRole 主表 / byModel 折叠，
 * 五档 token 数。金额与按期聚合随后端 #29，不在本版。
 */
export function UsageCard({ projectId }: { projectId: string }) {
  const { data, isPending } = useProjectUsage(projectId);

  return (
    <Card className="gap-3 py-4">
      <CardHeader>
        <CardTitle className="text-sm">用量</CardTitle>
        <CardDescription>
          共 {formatTokenCount(usageTotalTokens(data?.total))} token
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <TokenTable
              rows={[
                { label: "合计", tokens: data?.total },
                ...(data?.byRole ?? []).map((r) => ({
                  // 展示纪律（spec 0002 §6）：只走展示名字段，技术键不示人
                  label: r.roleLabel ?? "—",
                  tokens: r.tokens,
                })),
              ]}
            />
            {(data?.byModel ?? []).length > 0 && (
              <Collapsible>
                <CollapsibleTrigger
                  render={
                    <Button variant="ghost" size="xs" className="w-full text-muted-foreground" />
                  }
                >
                  按模型明细 <ChevronDown className="size-3" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <TokenTable
                    rows={(data?.byModel ?? []).map((m) => ({
                      label: [m.provider, m.model].filter(Boolean).join("/"),
                      tokens: m.tokens,
                    }))}
                  />
                </CollapsibleContent>
              </Collapsible>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** 五档小表（右栏宽度适配：标签列 + 五个数字列）。 */
function TokenTable({ rows }: { rows: { label: string; tokens?: TokenUsage }[] }) {
  if (rows.length === 0) return null;
  return (
    <Table className="text-xs tabular-nums">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-6 p-1.5 pl-0 text-muted-foreground" />
          {TOKEN_USAGE_ROWS.map((row) => (
            <TableHead key={row.key} className="h-6 p-1.5 text-right font-normal text-muted-foreground">
              {row.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label}>
            <TableCell className="max-w-24 truncate p-1.5 pl-0 font-medium">{row.label}</TableCell>
            {TOKEN_USAGE_ROWS.map((col) => (
              <TableCell key={col.key} className="p-1.5 text-right text-muted-foreground">
                {formatTokenCount(tokenCount(row.tokens, col.key))}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
