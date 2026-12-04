import React, { useState } from 'react';
import { adminApi } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res: any = await adminApi.login(username, password);
      if (res.data.user.role !== 'admin') {
        setError('该账号无后台权限');
        return;
      }
      localStorage.setItem('shophub_admin_token', res.data.token);
      window.location.reload();
    } catch (err: any) {
      setError(err.message || '登录失败');
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <h1>ShopHub 管理后台</h1>
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="管理员账号" />
        <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="密码" />
        {error && <p className="error">{error}</p>}
        <button type="submit">登录</button>
      </form>
    </div>
  );
}
