<script setup lang="ts">
import type { Product } from '../types';

defineProps<{ product: Product }>();
</script>

<template>
  <RouterLink :to="`/products/${product.id}`" class="card">
    <div class="cover">
      <img :src="product.cover" :alt="product.name" loading="lazy" />
    </div>
    <div class="info">
      <div class="name">{{ product.name }}</div>
      <div class="desc">{{ product.description }}</div>
      <div class="price-row">
        <span class="price">¥{{ product.price }}</span>
        <span v-if="product.original_price" class="origin">¥{{ product.original_price }}</span>
        <span class="sales">已售 {{ product.sales }}</span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.card { display: block; background: #fff; border-radius: 8px; overflow: hidden; transition: box-shadow .2s; }
.card:hover { box-shadow: 0 4px 16px rgba(0,0,0,.12); }
.cover { aspect-ratio: 1; background: #f0f0f0; display: flex; align-items: center; justify-content: center; }
.cover img { max-width: 100%; max-height: 100%; object-fit: cover; }
.info { padding: 12px; }
.name { font-size: 15px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.desc { font-size: 12px; color: #999; margin: 4px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.price-row { display: flex; align-items: baseline; gap: 8px; }
.price { color: #e74c3c; font-size: 18px; font-weight: 700; }
.origin { color: #bbb; font-size: 12px; text-decoration: line-through; }
.sales { margin-left: auto; font-size: 12px; color: #999; }
</style>
