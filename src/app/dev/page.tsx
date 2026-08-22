import { ProjectListView } from "@/components/user-portal/project-list-view";

/** 开发平台落地页（spec 0003 §1）= 项目列表（#20 组件场景化取用，issue #21）。 */
export default function DevHomePage() {
  return <ProjectListView title="项目列表" description="主链推进中的项目；门就绪与智能体等待点会进入待办中心" />;
}
