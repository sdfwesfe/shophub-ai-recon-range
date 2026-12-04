<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();

onMounted(() => {
  auth.fetchMe();
  if (auth.isLoggedIn) cart.fetch();
});

function logout() {
  auth.logout();
  router.push('/');
}
</script>

<template>
  <header class="navbar">
    <div class="navbar-inner">
      <a href="/" class="logo">ShopHub<span class="sub">优选商城</span></a>
      <div class="search" @keyup.enter="router.push({ name: 'search', query: { q: ($event.target as HTMLInputElement).value } })">
        <input type="text" placeholder="搜索商品" />
        <button>搜索</button>
      </div>
      <nav class="links">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/products">全部商品</RouterLink>
        <RouterLink to="/cart">购物车({{ cart.count }})</RouterLink>
        <template v-if="auth.isLoggedIn">
          <RouterLink to="/orders">我的订单</RouterLink>
          <RouterLink to="/profile">{{ auth.user?.nickname || auth.user?.username }}</RouterLink>
          <a href="#" @click.prevent="logout">退出</a>
        </template>
        <template v-else>
          <RouterLink to="/login">登录</RouterLink>
          <RouterLink to="/register">注册</RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
.navbar-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; gap: 24px; padding: 12px 16px; }
.logo { font-size: 22px; font-weight: 700; color: #e74c3c; }
.logo .sub { font-size: 12px; color: #999; margin-left: 6px; font-weight: 400; }
.search { flex: 1; display: flex; }
.search input { flex: 1; padding: 8px 12px; border: 2px solid #e74c3c; border-right: none; border-radius: 4px 0 0 4px; outline: none; }
.search button { padding: 8px 20px; background: #e74c3c; color: #fff; border: none; border-radius: 0 4px 4px 0; }
.links { display: flex; gap: 16px; align-items: center; font-size: 14px; }
.links a { color: #555; }
.links a:hover { color: #e74c3c; }
</style>
