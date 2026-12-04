<template>
  <div>
    <header class="nav">
      <div class="nav-inner">
        <NuxtLink to="/" class="brand">ShopHub</NuxtLink>
        <nav>
          <NuxtLink to="/">首页</NuxtLink>
          <NuxtLink to="/about">关于我们</NuxtLink>
          <NuxtLink to="/news">新闻动态</NuxtLink>
          <a href="/">进入商城</a>
        </nav>
      </div>
    </header>
    <main>
      <NuxtPage />
    </main>
    <footer class="footer">
      <p>© {{ new Date().getFullYear() }} ShopHub 优选商城 · 让品质生活更简单</p>
    </footer>
  </div>
</template>

<style scoped>
.nav { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
.nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; }
.brand { font-size: 20px; font-weight: 700; color: #e74c3c; }
nav { display: flex; gap: 20px; font-size: 14px; }
nav a { color: #555; }
nav a:hover { color: #e74c3c; }
.footer { text-align: center; color: #999; font-size: 13px; padding: 32px; background: #fafafa; margin-top: 40px; }
</style>
