<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { categoryApi, productApi } from '../api';
import ProductCard from '../components/ProductCard.vue';
import type { Category, Product } from '../types';

const categories = ref<Category[]>([]);
const products = ref<Product[]>([]);

onMounted(async () => {
  try {
    const catRes = await categoryApi.list() as any;
    categories.value = catRes.data.list;
  } catch (e) {}
  try {
    const prodRes = await productApi.list({ page: 1, limit: 8, sort: 'sales', order: 'desc' }) as any;
    products.value = prodRes.data.list;
  } catch (e) {}
});
</script>

<template>
  <div class="home">
    <section class="banner">
      <h1>ShopHub 优选商城</h1>
      <p>精选好物，品质生活</p>
    </section>
    <section class="cats">
      <RouterLink v-for="c in categories" :key="c.id" :to="`/products?category=${c.id}`" class="cat">
        <span class="icon">{{ c.icon }}</span>
        <span>{{ c.name }}</span>
      </RouterLink>
    </section>
    <section class="section">
      <h2>热销推荐</h2>
      <div class="grid">
        <ProductCard v-for="p in products" :key="p.id" :product="p" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home { max-width: 1200px; margin: 0 auto; padding: 16px; }
.banner { background: linear-gradient(135deg, #e74c3c, #f39c12); color: #fff; padding: 48px 32px; border-radius: 12px; margin-bottom: 20px; }
.banner h1 { font-size: 32px; }
.banner p { margin-top: 8px; opacity: .9; }
.cats { display: flex; gap: 16px; margin-bottom: 24px; }
.cat { flex: 1; background: #fff; border-radius: 8px; padding: 20px; text-align: center; }
.cat .icon { display: block; font-size: 28px; margin-bottom: 8px; }
.section h2 { margin-bottom: 16px; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
@media (max-width: 768px) { .grid { grid-template-columns: repeat(2, 1fr); } }
</style>
