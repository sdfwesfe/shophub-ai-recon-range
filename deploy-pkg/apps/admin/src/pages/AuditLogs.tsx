import React, { useEffect, useState } from 'react';
import { adminApi } from '../api';

export default function AuditLogs() {
  const [list, setList] = useState<any[]>([]);

  useEffect(() => {
    adminApi.listAuditLogs({ page: 1, limit: 50 }).then((res: any) => setList(res.data.list));
  }, []);

  return (
    <div>
      <h2>审计日志</h2>
      <table className="table">
        <thead><tr><th>ID</th><th>用户</th><th>操作</th><th>资源</th><th>IP</th><th>时间</th></tr></thead>
        <tbody>
          {list.map(l => (
            <tr key={l.id}>
              <td>{l.id}</td>
              <td>{l.username || '-'}</td>
              <td>{l.action}</td>
              <td>{l.resource}</td>
              <td>{l.ip}</td>
              <td>{l.created_at}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
