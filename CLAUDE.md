# aiplatform-web

前端项目，基于 Next.js。

## 技术栈

- Next.js（App Router）/ React / TypeScript（strict）
- Tailwind CSS v4 + shadcn/ui 全量 / Zustand / pnpm
- 路径别名：`@/*` → `./src/*`，工具函数：`@/lib/utils`（cn）

## 常用命令

- 开发：`pnpm dev`（端口 3333）
- 构建：`pnpm build`
- 代码检查：`pnpm lint`
- 类型检查：`pnpm typecheck`

## 编码规范

- 函数组件 + hooks，禁止 class 组件
- 状态管理：Zustand store，放 `src/lib/store/`
- 样式：Tailwind CSS，用 `cn()` 合并类名；UI 组件一律取 `@/components/ui/`（全量已备），缺的 `pnpm dlx shadcn@latest add`，图标用 lucide
- API 调用：通过 Next.js rewrite 代理 `/api/*` → 后端，前端直接 fetch

## Agent skills

### Issue tracker

Issue 跟踪在 GitHub Issues（ZhangColin/aiplatform-web），用 `gh` CLI 操作。See `docs/agents/issue-tracker.md`.

### Triage labels

使用五个默认 triage 标签（needs-triage / needs-info / ready-for-agent / ready-for-human / wontfix）。See `docs/agents/triage-labels.md`.

### Domain docs

Single-context 布局：根目录 `CONTEXT.md` + `docs/adr/`。See `docs/agents/domain.md`.

