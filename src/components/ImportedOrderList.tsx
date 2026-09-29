import { Trash2 } from "lucide-react";
import type { PlatformOrderRecord } from "../integrations/types";
import { Button } from "./Button";

type ImportedOrderListProps = {
  orders: PlatformOrderRecord[];
  onDelete: (orderId: string) => void;
};

const platformLabel: Record<PlatformOrderRecord["platform"], string> = {
  meituan: "美团",
  eleme: "饿了么",
  manual: "手动",
  mock: "Mock"
};

const feedbackLabel: Record<NonNullable<PlatformOrderRecord["userFeedback"]>, string> = {
  satisfied: "满意",
  neutral: "一般",
  unsatisfied: "不满意",
  noFeedback: "未反馈"
};

export function ImportedOrderList({ orders, onDelete }: ImportedOrderListProps) {
  if (orders.length === 0) {
    return <p className="empty">还没有导入的外卖订单。</p>;
  }

  return (
    <div className="imported-order-list">
      {orders.map((order) => (
        <article className="imported-order-item" key={order.id}>
          <div>
            <strong>{new Date(order.orderedAt).toLocaleString()}</strong>
            <p>{platformLabel[order.platform]} · {order.shopName} · {order.dishName} · ¥{order.price}</p>
            <span>反馈：{order.userFeedback ? feedbackLabel[order.userFeedback] : "未记录"}</span>
          </div>
          <Button icon={<Trash2 size={17} />} onClick={() => onDelete(order.id)} variant="secondary">删除</Button>
        </article>
      ))}
    </div>
  );
}
