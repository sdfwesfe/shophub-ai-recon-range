import React, { useEffect, useState } from 'react';
import { adminApi } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    adminApi.stats().then((res: any) => setStats(res.data));
  }, []);

  const cards = [
    { label: '用户总数', value: stats.users },
    { label: '商品总数', value: stats.products },
    { label: '订单总数', value: stats.orders },
    { label: '今日订单', value: stats.todayOrders },
    { label: '累计营收', value: '¥' + (stats.revenue || 0) },
  ];

  return (
    <div>
      <h2>仪表盘</h2>
      <div className="stat-grid">
        {cards.map(c => (
          <div className="stat-card" key={c.label}>
            <div className="value">{c.value ?? '-'}</div>
            <div className="label">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
