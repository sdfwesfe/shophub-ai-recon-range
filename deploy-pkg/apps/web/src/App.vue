<script setup lang="ts">
import { RouterView } from 'vue-router';
import Navbar from './components/Navbar.vue';
</script>

<template>
  <Navbar />
  <RouterView />
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="col">
        <h4>购物指南</h4>
        <RouterLink to="/products">全部商品</RouterLink>
        <RouterLink to="/cart">购物车</RouterLink>
        <RouterLink to="/orders">我的订单</RouterLink>
      </div>
      <div class="col">
        <h4>客户服务</h4>
        <a href="/help/">帮助中心</a>
        <a href="/campaign/">优惠活动</a>
        <a href="/site/about">关于我们</a>
      </div>
      <div class="col">
        <h4>合作伙伴</h4>
        <a href="/open/">开放平台</a>
        <a href="/admin/">商家后台</a>
        <a href="/site/">品牌官网</a>
      </div>
      <div class="col about">
        <h4>ShopHub 优选商城</h4>
        <p>精选全球好物，品质生活从这里开始。</p>
        <p>客服热线：400-800-8888</p>
      </div>
    </div>
    <div class="copyright">© 2018-2026 ShopHub 优选商城 · 让品质生活更简单</div>
  </footer>
</template>

<style scoped>
.site-footer { background: #2c3e50; color: #bdc3c7; margin-top: 40px; }
.footer-inner { max-width: 1200px; margin: 0 auto; padding: 32px 16px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.col { display: flex; flex-direction: column; gap: 8px; }
.col h4 { color: #fff; font-size: 14px; margin-bottom: 4px; }
.col a { color: #bdc3c7; font-size: 13px; }
.col a:hover { color: #fff; }
.about p { font-size: 13px; color: #8c9bab; }
.copyright { text-align: center; padding: 16px; font-size: 12px; color: #8c9bab; border-top: 1px solid #34495e; }
@media (max-width: 768px) { .footer-inner { grid-template-columns: repeat(2, 1fr); } }
</style>
