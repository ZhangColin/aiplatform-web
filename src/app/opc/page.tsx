import { TodoListView } from "@/components/todo/todo-list-view";

/**
 * 任务平台落地页 = 我的任务（spec 0003 §1/§2.1）：骨架壳（issue #21）——v1 消费
 * `view=opc` 待办（恒空），任务卡片网格随 A4 任务 API 替换本页内容。
 */
export default function OpcHomePage() {
  return (
    <TodoListView
      view="opc"
      title="我的任务"
      description="分配给你的测试任务会出现在这里"
      emptyText="暂无任务"
    />
  );
}
