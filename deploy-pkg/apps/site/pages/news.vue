<template>
  <div class="page">
    <h1>新闻动态</h1>
    <div class="list">
      <article v-for="n in news" :key="n.id" class="item">
        <h2>{{ n.title }}</h2>
        <p class="date">{{ n.date }}</p>
        <p>{{ n.summary }}</p>
      </article>
    </div>
  </div>
</template>

<script setup>
const news = [
  { id: 1, title: 'ShopHub 双12 年终盛典正式开启', date: '2026-12-01', summary: '全场直降、限时秒杀、新人专享，多重优惠等你来。' },
  { id: 2, title: 'ShopHub 荣获年度品质电商奖', date: '2026-11-18', summary: '凭借正品保障与优质服务，ShopHub 获评年度品质电商平台。' },
  { id: 3, title: '全新升级：极速物流次日达', date: '2026-10-30', summary: 'ShopHub 全面升级仓储物流体系，核心城市实现次日达。' },
];
</script>

<style scoped>
.page { max-width: 800px; margin: 40px auto; padding: 0 16px; }
.item { background: #fff; border-radius: 8px; padding: 20px; margin-bottom: 16px; }
.item h2 { font-size: 18px; margin: 0 0 8px; }
.date { color: #999; font-size: 13px; }
.item p { color: #666; }
</style>
