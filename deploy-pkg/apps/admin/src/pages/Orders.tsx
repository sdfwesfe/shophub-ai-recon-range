import React, { useEffect, useState } from 'react';
import { adminApi } from '../api';

const statusMap: Record<string, string> = {
  pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消',
};

export default function Orders() {
  const [list, setList] = useState<any[]>([]);

  async function load() {
    const res: any = await adminApi.listOrders({ page: 1, limit: 50 });
    setList(res.data.list);
  }

  useEffect(() => { load(); }, []);

  async function ship(id: number) {
    await adminApi.updateOrderStatus(id, 'shipped');
    load();
  }

  return (
    <div>
      <h2>订单管理</h2>
      <table className="table">
        <thead><tr><th>订单号</th><th>用户</th><th>金额</th><th>状态</th><th>时间</th><th>操作</th></tr></thead>
        <tbody>
          {list.map(o => (
            <tr key={o.id}>
              <td>{o.order_no}</td>
              <td>{o.username}</td>
              <td>¥{o.pay_amount}</td>
              <td>{statusMap[o.status] || o.status}</td>
              <td>{o.created_at}</td>
              <td>{o.status === 'paid' && <button onClick={() => ship(o.id)}>发货</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
