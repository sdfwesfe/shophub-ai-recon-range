<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const cart = useCartStore();

onMounted(() => cart.fetch());
</script>

<template>
  <div class="cart">
    <h1>购物车</h1>
    <div v-if="!cart.items.length" class="empty">购物车还是空的，去逛逛吧</div>
    <div v-else class="list">
      <div v-for="item in cart.items" :key="item.id" class="item">
        <img :src="item.cover" class="img" />
        <div class="info">
          <div class="name">{{ item.name }}</div>
          <div class="price">¥{{ item.price }}</div>
        </div>
        <div class="qty">
          <button @click="cart.update(item.id, item.quantity - 1)">-</button>
          <span>{{ item.quantity }}</span>
          <button @click="cart.update(item.id, item.quantity + 1)">+</button>
        </div>
        <button class="remove" @click="cart.remove(item.id)">删除</button>
      </div>
    </div>
    <div v-if="cart.items.length" class="footer">
      <span>合计: <b class="total">¥{{ cart.total.toFixed(2) }}</b></span>
      <button class="btn-primary" @click="router.push('/checkout')">去结算</button>
    </div>
  </div>
</template>

<style scoped>
.cart { max-width: 900px; margin: 0 auto; padding: 16px; }
.empty { text-align: center; color: #999; padding: 60px; }
.list { background: #fff; border-radius: 12px; padding: 16px; }
.item { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
.img { width: 64px; height: 64px; background: #f5f5f5; border-radius: 8px; }
.info { flex: 1; }
.name { font-weight: 500; }
.price { color: #e74c3c; }
.qty { display: flex; align-items: center; }
.qty button { width: 28px; height: 28px; border: 1px solid #ddd; background: #fff; }
.qty span { width: 36px; text-align: center; }
.remove { color: #999; border: none; background: none; }
.footer { display: flex; justify-content: flex-end; align-items: center; gap: 20px; margin-top: 20px; }
.total { color: #e74c3c; font-size: 24px; }
.btn-primary { padding: 10px 32px; background: #e74c3c; color: #fff; border: none; border-radius: 6px; font-size: 16px; }
</style>
