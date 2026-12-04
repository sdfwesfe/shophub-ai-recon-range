export default defineNuxtConfig({
  app: {
    baseURL: '/site/',
    head: {
      title: 'ShopHub 优选商城 - 品质好物',
      meta: [
        { name: 'description', content: 'ShopHub 优选商城，精选全球好物，品质生活从这里开始。' },
        { name: 'keywords', content: 'ShopHub,优选商城,品质好物,电商' },
      ],
      htmlAttrs: { lang: 'zh-CN' },
    },
  },
  ssr: true,
  css: ['~/assets/css/main.css'],
});
