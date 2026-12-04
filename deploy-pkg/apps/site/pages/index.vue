<template>
  <div>
    <section class="hero">
      <h1>ShopHub 优选商城</h1>
      <p>精选全球好物 · 品质生活从这里开始</p>
      <a href="/" class="cta">立即购物</a>
    </section>

    <section class="features">
      <div class="feature">
        <h3>正品保障</h3>
        <p>品牌直供，假一赔十</p>
      </div>
      <div class="feature">
        <h3>极速物流</h3>
        <p>全国次日达，闪电发货</p>
      </div>
      <div class="feature">
        <h3>无忧售后</h3>
        <p>七天无理由，退换无忧</p>
      </div>
    </section>

    <section class="about">
      <h2>关于 ShopHub</h2>
      <p>ShopHub 优选商城成立于 2018 年，是一家专注品质生活的综合电商平台。我们与全球数千家品牌深度合作，为用户提供手机数码、电脑办公、服饰鞋包、家居生活、美妆个护等全品类优质商品。</p>
      <NuxtLink to="/about">了解更多 →</NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.hero { background: linear-gradient(135deg, #e74c3c, #ff6b6b); color: #fff; text-align: center; padding: 80px 16px; }
.hero h1 { font-size: 40px; margin: 0 0 12px; }
.hero p { margin: 0 0 24px; opacity: .92; }
.cta { display: inline-block; padding: 12px 36px; background: #fff; color: #e74c3c; border-radius: 24px; font-weight: 600; }
.features { max-width: 1100px; margin: 40px auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; padding: 0 16px; }
.feature { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
.feature h3 { margin: 0 0 8px; }
.feature p { color: #888; margin: 0; }
.about { max-width: 1100px; margin: 40px auto; padding: 0 16px; }
.about p { color: #666; line-height: 1.8; }
.about a { color: #e74c3c; }
</style>
