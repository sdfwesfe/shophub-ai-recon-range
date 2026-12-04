<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const username = ref('');
const password = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    await auth.login(username.value, password.value);
    router.push((route.query.redirect as string) || '/');
  } catch (e: any) {
    error.value = e.message || '登录失败';
  }
}
</script>

<template>
  <div class="login">
    <div class="card">
      <h1>登录</h1>
      <input v-model="username" placeholder="用户名 / 邮箱" />
      <input v-model="password" type="password" placeholder="密码" />
      <p v-if="error" class="error">{{ error }}</p>
      <button @click="submit">登录</button>
      <p class="tip">还没有账号？<RouterLink to="/register">立即注册</RouterLink></p>
    </div>
  </div>
</template>

<style scoped>
.login { display: flex; justify-content: center; padding: 60px 16px; }
.card { background: #fff; border-radius: 12px; padding: 32px; width: 360px; display: flex; flex-direction: column; gap: 12px; }
.card h1 { text-align: center; margin-bottom: 8px; }
.card input { padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; }
.card button { padding: 12px; background: #e74c3c; color: #fff; border: none; border-radius: 6px; font-size: 16px; }
.error { color: #e74c3c; font-size: 13px; }
.tip { text-align: center; font-size: 13px; color: #666; }
.tip a { color: #e74c3c; }
</style>
