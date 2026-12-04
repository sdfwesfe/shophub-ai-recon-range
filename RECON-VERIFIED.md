# ShopHub 靶场 — 源码核实清单（Ground Truth）

核实对象：`shophub-deploy-20261204.tar.gz`（解包后 `deploy-pkg/`，87 个文件，145,775 字节）。
核实方式：静态解包 + 源码解析；未执行构建。所有计数均由文件系统与路由源码统计得出，不采用文档自述。

---

## 1. 文件统计

| 扩展名 | 数量 | 说明 |
|---|---:|---|
| `.js` | 16 | 后端 14、Webpack 配置 1、帮助中心 1 |
| `.ts` | 20 | Web 9、Angular 8、Nuxt 配置 1、后台 2 |
| `.vue` | 18 | Web 14、Nuxt 4 |
| `.tsx` | 8 | 后台入口 1 + App 1 + 页面 6 |
| `.html` | 5 | Web/后台/开放平台/Angular 入口、帮助、活动页 |
| `.css` | 5 | 各站样式 |
| `.json` | 9 | package.json / tsconfig / angular.json |
| `.md` | 3 | docs/README、TECH、API |
| `.sh` | 1 | deploy.sh |
| `.conf` | 1 | nginx.conf |
| `.service` | 1 | systemd unit |
| **`.js.map`** | **0** | 无 `dist`，构建产物未打包 |

代码行数：`.js` 1,019；`.vue` 904；`.ts` 718；`.tsx` 310。

16 个 `.js` 全量清单：

```
apps/api/src/server.js                 45 行   后端入口/路由挂载
apps/api/src/db.js                    168 行   13 张表 DDL
apps/api/src/seed.js                   58 行   种子数据
apps/api/src/middleware/auth.js        28 行   JWT 签发/校验/adminOnly
apps/api/src/routes/auth.js            73 行
apps/api/src/routes/products.js        82 行
apps/api/src/routes/cart.js            57 行
apps/api/src/routes/orders.js          76 行
apps/api/src/routes/payments.js        48 行
apps/api/src/routes/admin.js          105 行
apps/api/src/routes/open.js            96 行
apps/api/src/routes/misc.js            38 行
apps/api/src/utils/response.js         18 行
apps/api/src/utils/sign.js             24 行
apps/admin/webpack.config.js           53 行
apps/help/static/app.js                50 行
```

---

## 2. 技术栈与 JS 技术点

### 2.1 框架与版本（来自 package.json）

| 应用 | 依赖 |
|---|---|
| web | vue 3.4.15、vue-router 4.2.5、pinia 2.1.7、axios 1.6.2；vite 5.0.12、@vitejs/plugin-vue 5.0.3、typescript 5.3.3 |
| admin | react 18.2、react-dom 18.2、react-router-dom 6.21、axios 1.6.2；webpack 5.89、babel 7.23（preset-env/react/typescript）、typescript 5.3.3 |
| open | @angular/* 17.0、rxjs 7.8、zone.js 0.14、tslib 2.3；@angular-devkit/build-angular 17.0、typescript 5.2.2 |
| site | nuxt 3.9、vue 3.4.15、vue-router 4.2.5 |
| api | express 4.18.2、better-sqlite3 9.4.3、bcryptjs 2.4.3、jsonwebtoken 9.0.2、multer 1.4.5-lts.1、cors 2.8.5 |
| campaign | jQuery 3.7.1（jsDelivr CDN） |

### 2.2 已核实的 JS/前端技术点

- **Vue 3**：SFC + `<script setup lang="ts">`；`createApp` + `createPinia`；Vue Router `createWebHistory`，11 条路由全部 `component: () => import(...)` 懒加载；Pinia `defineStore`（auth/cart）；axios `create()` 实例 + 请求/响应拦截器；`localStorage` 存 token。
- **React 18**：函数组件 + Hooks（useState/useEffect/useRef）；`React.lazy` + `Suspense` 代码分割；React Router 6 `Routes/Route/NavLink`；axios 实例 + 拦截器；`localStorage` 存 admin token。
- **Angular 17**：standalone 组件；`bootstrapApplication` + `provideRouter` + `provideHttpClient`；5 条 `loadComponent` 懒加载路由；`HttpClient` + `HttpParams` + `HttpHeaders`；RxJS `subscribe`；Web Crypto `crypto.subtle` 做 HMAC-SHA256。
- **Nuxt 3**：`ssr: true`、`baseURL: '/site/'`、`nuxt generate` 预渲染；`pages/` 文件路由；`NuxtLink` / `NuxtPage`。
- **传统页面**：帮助中心为 ES5 IIFE，`JSON.parse` 读取 `<script type="application/json" id="faq-data">`，`addEventListener` + `innerHTML` 渲染 12 条 FAQ；活动页为内嵌脚本 + jQuery `$.getJSON` / `$.ajax`，`setInterval` 倒计时、`$(document).on` 事件委托。
- **构建**：Vite `sourcemap: true` + `manualChunks`（vue-vendor / axios-vendor）；Webpack `devtool: 'source-map'` + `runtimeChunk: 'single'` + `splitChunks.cacheGroups.vendor`；Angular `sourceMap: true`（application builder）；Nuxt Nitro/Vite。
- **HTTP 客户端**：axios（web/admin）、Angular HttpClient（open）、jQuery AJAX（campaign）；源码中**没有**原生 `fetch()` 调用、**没有** `XMLHttpRequest`、**没有** `WebSocket`/`EventSource`/Service Worker。
- **认证存储**：`shophub_token`（web/open/campaign）、`shophub_admin_token`（admin），均为 localStorage。
- **安全实现**：JWT HS256（access 2h、refresh 7d）、bcryptjs cost 10、支付回调 HMAC-SHA256、开放平台 HMAC-SHA256 + 5 分钟时间窗 + nonce、CORS `cors()` 全开、multer 上传至 `/tmp/shophub-uploads/`。

---

## 3. REST 接口清单（42 个，逐条核对）

统一前缀 `/api/v1`；响应格式 `{code, message, data}`；鉴权头 `Authorization: Bearer <JWT>`。

| # | 方法 | 路径 | 鉴权 | 参数 |
|---:|---|---|---|---|
| 1 | POST | `/auth/login` | 无 | body: `username` `password` |
| 2 | POST | `/auth/register` | 无 | body: `username` `email` `password` `nickname?` |
| 3 | POST | `/auth/refresh` | 无 | body: `refreshToken` |
| 4 | POST | `/auth/logout` | JWT | — |
| 5 | GET | `/auth/me` | JWT | — |
| 6 | GET | `/products` | 无 | query: `page` `limit` `category` `keyword` `sort` `order` `minPrice` `maxPrice` |
| 7 | GET | `/products/:id` | 无 | path: `id` |
| 8 | GET | `/products/:id/reviews` | 无 | path: `id`; query: `page` `limit` |
| 9 | POST | `/products/:id/reviews` | JWT | path: `id`; body: `rating` `content` |
| 10 | GET | `/categories` | 无 | — |
| 11 | GET | `/categories/:id/products` | 无 | path: `id`; query: `page` `limit` |
| 12 | GET | `/search` | 无 | query: `q` `type` `page` `size` |
| 13 | GET | `/cart` | JWT | — |
| 14 | POST | `/cart/items` | JWT | body: `productId` `quantity` |
| 15 | PUT | `/cart/items/:id` | JWT | path: `id`; body: `quantity` |
| 16 | DELETE | `/cart/items/:id` | JWT | path: `id` |
| 17 | POST | `/orders` | JWT | body: `items[{productId,quantity}]` `receiverName` `receiverPhone` `receiverAddress` `remark` |
| 18 | GET | `/orders` | JWT | query: `page` `limit` `status` |
| 19 | GET | `/orders/:id` | JWT | path: `id` |
| 20 | POST | `/orders/:id/cancel` | JWT | path: `id` |
| 21 | POST | `/payments` | JWT | body: `orderId` `channel` `notifyUrl` |
| 22 | POST | `/payments/notify` | HMAC | body: `paymentNo` `transactionId` `orderId` `amount` `status` `sign` |
| 23 | GET | `/payments/:orderId` | JWT | path: `orderId` |
| 24 | GET | `/admin/stats` | JWT+admin | — |
| 25 | GET | `/admin/users` | JWT+admin | query: `page` `limit` `keyword` `role` |
| 26 | PUT | `/admin/users/:id` | JWT+admin | path: `id`; body: `status` `role` |
| 27 | GET | `/admin/orders` | JWT+admin | query: `page` `limit` `status` |
| 28 | PUT | `/admin/orders/:id/status` | JWT+admin | path: `id`; body: `status` |
| 29 | POST | `/admin/products` | JWT+admin | body: `categoryId` `name` `slug` `description` `price` `originalPrice` `stock` `cover` |
| 30 | PUT | `/admin/products/:id` | JWT+admin | path: `id`; body: `name` `description` `price` `stock` `status` |
| 31 | GET | `/admin/audit-logs` | JWT+admin | query: `page` `limit` `action` `username` |
| 32 | POST | `/open/apps` | JWT | body: `appName` |
| 33 | GET | `/open/apps` | JWT | — |
| 34 | GET | `/open/apps/:id` | JWT | path: `id` |
| 35 | POST | `/open/apps/:id/reset-secret` | JWT | path: `id` |
| 36 | DELETE | `/open/apps/:id` | JWT | path: `id` |
| 37 | GET | `/open/stats` | JWT | — |
| 38 | GET | `/open/catalog` | HMAC | query: `appId` `timestamp` `nonce` `sign` `page` `size` |
| 39 | POST | `/upload` | JWT | multipart: `file` |
| 40 | GET | `/notifications` | JWT | query: `unread` |
| 41 | PUT | `/notifications/:id/read` | JWT | path: `id` |
| 42 | GET | `/health` | 无 | — |

### 参数汇总

- 路径参数（2）：`:id`、`:orderId`
- 查询参数（20）：`page` `limit` `size` `sort` `order` `category` `keyword` `q` `type` `status` `unread` `minPrice` `maxPrice` `role` `username` `action` `appId` `timestamp` `nonce` `sign`
- 请求体参数（32）：`username` `password` `email` `nickname` `refreshToken` `productId` `quantity` `rating` `content` `items` `receiverName` `receiverPhone` `receiverAddress` `remark` `orderId` `channel` `notifyUrl` `paymentNo` `transactionId` `amount` `sign` `appName` `categoryId` `name` `slug` `description` `price` `originalPrice` `stock` `cover` `status` `role`
- 请求头：`Authorization: Bearer`、`Content-Type: application/json`、`X-Client`（前端携带，后端未校验）
- 上传字段：`file`（multipart，multer single）

### 签名算法（两处）

```
open/catalog : sign = HMAC-SHA256("appId=..&nonce=..&timestamp=..", appSecret)   # 键名字典序
payments/notify: sign = HMAC-SHA256("amount=..&orderId=..&paymentNo=..&status=..&transactionId=..", PAYMENT_SECRET)
```
均输出十六进制小写；开放平台时间戳 5 分钟有效。

---

## 4. 前端接口调用面

| 应用 | 调用方式 | 调用的接口 |
|---|---|---|
| web | axios（23 处） | auth 4、products 4、categories 2、search 1、cart 4、orders 4、payments 2、notifications 2 |
| admin | axios（10 处） | auth/login、admin/stats、products、admin/products、admin/products/:id、admin/orders、admin/orders/:id/status、admin/users、admin/users/:id、admin/audit-logs |
| open | Angular HttpClient（8 处） | auth/login、open/apps（POST/GET）、open/apps/:id、reset-secret、DELETE、open/stats、open/catalog |
| campaign | jQuery（3 处） | GET /products ×2、POST /cart/items |
| site / help | 无 | 纯静态/本地数据 |

页面路由共 27 条：Vue 11、React 6（5 个受保护页 + 登录）、Angular 5、Nuxt 3、帮助中心 1、活动页 1。

---

## 5. 文档与源码的偏差（需注意）

| 文档表述 | 源码事实 |
|---|---|
| TECH.md：“合计 44 个 JS、36 个 .js.map、295 个源码文件” | 部署包内 **16 个 `.js`、0 个 `.js.map`、无 `dist`**；该数字只能是构建后口径，本包无法复核 |
| TECH.md：“import.meta.glob 批量懒加载模块” | 全仓库仅在 TECH.md 出现，源码未使用 |
| TECH.md：“动态 import 表达式 `import('./modules/${name}')`” | 不存在；实际为静态路径的路由懒加载 |
| TECH.md：“fetch API（后端调用、帮助中心、营销页）”“XMLHttpRequest” | 无原生 `fetch`、无 `XMLHttpRequest`；活动页用 jQuery，后端无出站请求 |
| TECH.md：“nuxt generate 预渲染 11 个路由” | `apps/site/pages/` 仅 3 个页面（`/`、`/about`、`/news`） |
| API.md：“共 42 个 REST 接口” | 核对为 **42**，一致 |
| README：“六类站点场景” | 核实为 6 个前端（web/admin/open/site/help/campaign），一致 |
| README：13 张表、3 用户/5 分类/12 商品/1 应用 | 与 `db.js`、`seed.js` 一致 |

---

## 6. 运行与配置要点

- 端口：API `8080`（`PORT`）；nginx 80 反代 `/api/`。
- 数据库：SQLite `data/shophub.db`，WAL，外键开启；13 张表。
- 环境变量：`JWT_SECRET`（默认 `shophub-jwt-secret-2024`）、`PAYMENT_SECRET`（默认 `shophub-pay-secret-2024`）、`DB_PATH`、`PORT`。
- 静态根：`/opt/shophub/www`；`/admin/`、`/open/` 由 nginx alias + history 回退；`/site/` 为 Nuxt 预渲染产物；`/help/`、`/campaign/` 直接拷贝。
- 上传：multer dest `/tmp/shophub-uploads/`；nginx `client_max_body_size 20m`。
- CORS：`app.use(cors())`，无来源白名单。
