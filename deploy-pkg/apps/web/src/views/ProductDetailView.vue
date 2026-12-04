<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { productApi } from '../api';
import { useCartStore } from '../stores/cart';
import { useAuthStore } from '../stores/auth';
import type { Product } from '../types';

const route = useRoute();
const cart = useCartStore();
const auth = useAuthStore();
const product = ref<Product | null>(null);
const reviews = ref<any[]>([]);
const quantity = ref(1);
const rating = ref(5);
const content = ref('');

onMounted(async () => {
  const res = await productApi.detail(route.params.id as string) as any;
  product.value = res.data.product;
  reviews.value = res.data.reviews;
});

async function addToCart() {
  if (!auth.isLoggedIn) return;
  await cart.add(product.value!.id, quantity.value);
}

async function submitReview() {
  await productApi.addReview(product.value!.id.toString(), { rating: rating.value, content: content.value });
  content.value = '';
  const res = await productApi.reviews(product.value!.id.toString()) as any;
  reviews.value = res.data.list;
}
</script>

<template>
  <div class="detail" v-if="product">
    <div class="top">
      <div class="cover">
        <img :src="product.cover" :alt="product.name" />
      </div>
      <div class="info">
        <h1>{{ product.name }}</h1>
        <p class="desc">{{ product.description }}</p>
        <div class="price-box">
          <span class="price">¥{{ product.price }}</span>
          <span v-if="product.original_price" class="origin">¥{{ product.original_price }}</span>
        </div>
        <div class="meta">库存 {{ product.stock }} 件 · 已售 {{ product.sales }} 件</div>
        <div class="actions">
          <div class="qty">
            <button @click="quantity>1 && quantity--">-</button>
            <span>{{ quantity }}</span>
            <button @click="quantity++">+</button>
          </div>
          <button class="btn-primary" @click="addToCart">加入购物车</button>
        </div>
      </div>
    </div>
    <div class="reviews">
      <h2>用户评价</h2>
      <div v-for="r in reviews" :key="r.id" class="review">
        <strong>{{ r.nickname || '匿名用户' }}</strong>
        <span class="star">{{ '★'.repeat(r.rating) }}</span>
        <p>{{ r.content }}</p>
      </div>
      <div v-if="auth.isLoggedIn" class="form">
        <select v-model="rating">
          <option :value="5">5 星</option><option :value="4">4 星</option>
          <option :value="3">3 星</option><option :value="2">2 星</option><option :value="1">1 星</option>
        </select>
        <input v-model="content" placeholder="写点评价吧" />
        <button @click="submitReview">发表评价</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail { max-width: 1200px; margin: 0 auto; padding: 16px; }
.top { display: flex; gap: 32px; background: #fff; border-radius: 12px; padding: 24px; }
.cover { width: 400px; aspect-ratio: 1; background: #f5f5f5; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
.cover img { max-width: 100%; max-height: 100%; }
.info { flex: 1; }
.info h1 { font-size: 24px; }
.desc { color: #666; margin: 12px 0; }
.price-box { margin: 16px 0; }
.price { color: #e74c3c; font-size: 30px; font-weight: 700; }
.origin { color: #bbb; text-decoration: line-through; margin-left: 12px; }
.meta { color: #999; margin-bottom: 20px; }
.actions { display: flex; gap: 16px; align-items: center; }
.qty { display: flex; align-items: center; border: 1px solid #ddd; border-radius: 4px; }
.qty button { width: 32px; height: 32px; border: none; background: #f5f5f5; }
.qty span { width: 40px; text-align: center; }
.btn-primary { padding: 10px 32px; background: #e74c3c; color: #fff; border: none; border-radius: 6px; font-size: 16px; }
.reviews { margin-top: 20px; background: #fff; border-radius: 12px; padding: 24px; }
.review { padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
.star { color: #f39c12; }
.form { margin-top: 16px; display: flex; gap: 8px; }
.form select, .form input { padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; }
.form input { flex: 1; }
.form button { padding: 6px 16px; background: #e74c3c; color: #fff; border: none; border-radius: 4px; }
</style>
