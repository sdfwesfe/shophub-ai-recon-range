<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '../api';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();
const username = ref('');
const email = ref('');
const password = ref('');
const nickname = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    const res = await authApi.register({
      username: username.value,
      email: email.value,
      password: password.value,
      nickname: nickname.value,
    }) as any;
    auth.token = res.data.token;
    auth.user = res.data.user;
    localStorage.setItem('shophub_token', res.data.token);
    router.push('/');
  } catch (e: any) {
    error.value = e.message || '注册失败';
  }
}
</script>

<template>
  <div class="register">
    <div class="card">
      <h1>注册</h1>
      <input v-model="username" placeholder="用户名" />
      <input v-model="nickname" placeholder="昵称（选填）" />
      <input v-model="email" placeholder="邮箱" />
      <input v-model="password" type="password" placeholder="密码" />
      <p v-if="error" class="error">{{ error }}</p>
      <button @click="submit">注册</button>
    </div>
  </div>
</template>

<style scoped>
.register { display: flex; justify-content: center; padding: 60px 16px; }
.card { background: #fff; border-radius: 12px; padding: 32px; width: 360px; display: flex; flex-direction: column; gap: 12px; }
.card h1 { text-align: center; margin-bottom: 8px; }
.card input { padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; }
.card button { padding: 12px; background: #e74c3c; color: #fff; border: none; border-radius: 6px; font-size: 16px; }
.error { color: #e74c3c; font-size: 13px; }
</style>
