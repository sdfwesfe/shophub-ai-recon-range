<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { productApi, categoryApi } from '../api';
import ProductCard from '../components/ProductCard.vue';
import type { Product, Category } from '../types';

const route = useRoute();
const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const sort = ref('created_at');
const order = ref('desc');
const page = ref(1);
const total = ref(0);

async function load() {
  const params: Record<string, any> = { page: page.value, limit: 20, sort: sort.value, order: order.value };
  if (route.query.category) params.category = route.query.category;
  const res = await productApi.list(params) as any;
  products.value = res.data.list;
  total.value = res.data.pagination.total;
}

onMounted(async () => {
  try { const r = await categoryApi.list() as any; categories.value = r.data.list; } catch (e) {}
  load();
});

watch(() => [route.query.category, sort.value, order.value], () => { page.value = 1; load(); });
</script>

<template>
  <div class="plist">
    <aside class="sidebar">
      <h3>商品分类</h3>
      <RouterLink to="/products" class="item">全部</RouterLink>
      <RouterLink v-for="c in categories" :key="c.id" :to="`/products?category=${c.id}`" class="item">{{ c.icon }} {{ c.name }}</RouterLink>
    </aside>
    <main class="main">
      <div class="toolbar">
        <span>共 {{ total }} 件商品</span>
        <div class="sort">
          <button @click="sort='sales';order='desc'">销量</button>
          <button @click="sort='price';order='asc'">价格↑</button>
          <button @click="sort='price';order='desc'">价格↓</button>
          <button @click="sort='created_at';order='desc'">最新</button>
        </div>
      </div>
      <div class="grid">
        <ProductCard v-for="p in products" :key="p.id" :product="p" />
      </div>
      <div class="pager">
        <button :disabled="page<=1" @click="page--;load()">上一页</button>
        <span>{{ page }}</span>
        <button @click="page++;load()">下一页</button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.plist { max-width: 1200px; margin: 0 auto; padding: 16px; display: flex; gap: 16px; }
.sidebar { width: 180px; background: #fff; border-radius: 8px; padding: 16px; height: fit-content; }
.sidebar h3 { margin-bottom: 12px; }
.sidebar .item { display: block; padding: 8px 0; color: #555; }
.sidebar .item:hover { color: #e74c3c; }
.main { flex: 1; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.sort { display: flex; gap: 8px; }
.sort button { padding: 4px 10px; border: 1px solid #ddd; background: #fff; border-radius: 4px; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.pager { display: flex; justify-content: center; gap: 12px; margin-top: 24px; align-items: center; }
.pager button { padding: 6px 14px; border: 1px solid #ddd; background: #fff; border-radius: 4px; }
</style>
