# aiplatform-web 前端

AI 开发平台的前端门户（Phase A：三门户）。业务术语（项目/期/门/任务/HITL 等权威定义）以后端仓库 `aiplatform-server/CONTEXT.md` 为准，本表只收前端侧术语。

## Language

**门户（Portal）**:
平台的前端入口分区。v1 三门户：需求端（user）/ 开发平台（dev）/ 任务平台（opc）；管理后台（admin）建时加。代码按 `views/{user,dev,opc}` 分目录留拆分缝。
_Avoid_: 端（后端 glossary 的「四门户」含 v1 不建的 admin）

**工作台（Workbench）**:
开发平台门户内操作单个项目的 Replit 式界面（对话流 + 工作区 + 阶段/任务面板）。
_Avoid_: IDE、编辑器、控制台

**agent 直播画面（Agent Feed）**:
智能体执行过程的实时可视化（SSE 事件流渲染：流式文本 / 思考 / 工具调用 / 代码补丁摘要）。
_Avoid_: 干活日志、日志面板

**问答卡（Question Card）**:
智能体 HITL 提问的前端卡片（选项 / 多选 / 自定义输入，答后智能体继续）。
_Avoid_: 提问弹窗

**审批卡（Approval Card）**:
智能体工具权限请求的 HITL 卡片（允许 / 拒绝 + 终止任务逃生口）。
_Avoid_: 权限弹窗

**决策门卡（Gate Card）**:
主链决策门的前端呈现（通过 / 驳回必填意见并回传智能体）。
_Avoid_: 审批门、关卡

**待办中心**:
双端待办的统一呈现（「待我处理 N 项」：智能体等答复 / 任务待确认 / 可发复测 / 门待拍板 / 新任务 / 被驳回）。决策门与 HITL 等待点分端点、UI 统一呈现。
_Avoid_: 通知中心、消息中心

**预览（Preview）**:
项目环境暴露端口的页面入口，沙箱 iframe 呈现 agent 产物。
_Avoid_: demo 页、演示

**知识命中（Knowledge Hit）**:
阶段开始检索注入历史知识时，在前端的可见化呈现（历史知识卡片）。

**对接 issue**:
后端一块 swagger 就绪后发给本仓库的执行工作项（直接做，不进 wayfinder 图）。
_Avoid_: 联调单

**罐头流（Canned Stream）**:
UX 原型用的事件样本数据，仅供设计探索。「不 mock」约束的是对接层（不伪造 API 集成），罐头流不违反。
_Avoid_: mock 数据
