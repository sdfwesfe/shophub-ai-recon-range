<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { searchApi } from '../api';
import ProductCard from '../components/ProductCard.vue';
import type { Product } from '../types';

const route = useRoute();
const products = ref<Product[]>([]);
const keyword = ref(route.query.q as string || '');

async function search() {
  const res = await searchApi.search({ q: keyword.value, type: 'product', page: 1, size: 20 }) as any;
  products.value = res.data.list;
}

onMounted(search);
</script>

<template>
  <div class="search">
    <div class="bar">
      <input v-model="keyword" placeholder="搜索商品关键词" @keyup.enter="search" />
      <button @click="search">搜索</button>
    </div>
    <div class="grid">
      <ProductCard v-for="p in products" :key="p.id" :product="p" />
    </div>
  </div>
</template>

<style scoped>
.search { max-width: 1200px; margin: 0 auto; padding: 16px; }
.bar { display: flex; margin-bottom: 20px; }
.bar input { flex: 1; padding: 10px 14px; border: 2px solid #e74c3c; border-radius: 6px 0 0 6px; outline: none; }
.bar button { padding: 10px 24px; background: #e74c3c; color: #fff; border: none; border-radius: 0 6px 6px 0; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
</style>
