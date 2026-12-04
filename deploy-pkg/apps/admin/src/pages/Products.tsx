import React, { useEffect, useState } from 'react';
import { adminApi } from '../api';

export default function Products() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  async function load() {
    const res: any = await adminApi.listProducts({ page, limit: 20 });
    setList(res.data.list);
    setTotal(res.data.pagination.total);
  }

  useEffect(() => { load(); }, [page]);

  async function toggle(id: number, status: string) {
    const next = status === 'on_sale' ? 'off_sale' : 'on_sale';
    await adminApi.updateProduct(id, { status: next });
    load();
  }

  return (
    <div>
      <h2>商品管理</h2>
      <table className="table">
        <thead><tr><th>ID</th><th>名称</th><th>价格</th><th>库存</th><th>销量</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          {list.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>¥{p.price}</td>
              <td>{p.stock}</td>
              <td>{p.sales}</td>
              <td>{p.status === 'on_sale' ? '在售' : '下架'}</td>
              <td><button onClick={() => toggle(p.id, p.status)}>{p.status === 'on_sale' ? '下架' : '上架'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
        <span>{page} / {Math.ceil(total / 20)}</span>
        <button onClick={() => setPage(page + 1)}>下一页</button>
      </div>
    </div>
  );
}
