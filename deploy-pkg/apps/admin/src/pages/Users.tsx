import React, { useEffect, useState } from 'react';
import { adminApi } from '../api';

export default function Users() {
  const [list, setList] = useState<any[]>([]);

  async function load() {
    const res: any = await adminApi.listUsers({ page: 1, limit: 50 });
    setList(res.data.list);
  }

  useEffect(() => { load(); }, []);

  async function toggleStatus(u: any) {
    const next = u.status === 'active' ? 'disabled' : 'active';
    await adminApi.updateUser(u.id, { status: next });
    load();
  }

  return (
    <div>
      <h2>用户管理</h2>
      <table className="table">
        <thead><tr><th>ID</th><th>用户名</th><th>邮箱</th><th>昵称</th><th>角色</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          {list.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.nickname}</td>
              <td>{u.role === 'admin' ? '管理员' : '用户'}</td>
              <td>{u.status === 'active' ? '正常' : '禁用'}</td>
              <td>{u.role !== 'admin' && <button onClick={() => toggleStatus(u)}>{u.status === 'active' ? '禁用' : '启用'}</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
