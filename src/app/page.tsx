import { redirect } from "next/navigation";

/**
 * 临时入口：门户首页 = 新建项目 hero（CC 框，spec 0002 §3.1）落地前，先指到
 * 项目列表页（issue #20），登录后不至于落在模板页。
 */
export default function Home() {
  redirect("/projects");
}
