# ShopHub 前端 JS 技术栈介绍

本文档介绍 ShopHub 多场景电商平台涉及的各类前端 JavaScript 技术、框架、构建工具与资源形态。

## 一、前端框架

| 框架 | 版本 | 应用场景 | 位置 |
|------|------|----------|------|
| **Vue 3** | 3.4 | 商城主站（组合式 API + SFC） | `apps/web` |
| **React 18** | 18.2 | 运营管理后台（函数组件 + Hooks） | `apps/admin` |
| **Angular 17** | 17.0 | 开放平台（standalone 组件 + 依赖注入） | `apps/open` |
| **Nuxt 3** | 3.9 | 品牌官网（SSR/SSG，基于 Vue 3） | `apps/site` |

## 二、语言与工具链

- **TypeScript**：三端 SPA + 官网均使用 TS，严格模式、类型定义、接口约束
- **JavaScript (ES6+)**：后端（Node.js）、帮助中心、营销页使用原生 JS
- **Babel**：Webpack 端的 TS/JSX 转译（@babel/preset-env / react / typescript）
- **esbuild**：Vite 与 Angular 的底层构建引擎

## 三、打包构建工具

| 工具 | 版本 | 应用 | 特性 |
|------|------|------|------|
| **Vite** | 5.x | 商城主站 | 基于 Rollup + esbuild，极速冷启动 |
| **Webpack** | 5.x | 管理后台 | 成熟生态，splitChunks 代码分割 |
| **Angular CLI** | 17.x | 开放平台 | 基于 esbuild 的 application builder |
| **Nuxt (Nitro)** | 3.x | 品牌官网 | 服务端渲染 + 预渲染，内置 Vite/Rollup |

## 四、状态管理与路由

- **Pinia**：Vue 端状态管理（认证态、购物车）
- **Vue Router 4**：商城路由，懒加载 `component: () => import(...)`
- **React Router 6**：后台路由，`React.lazy` + `Suspense` 懒加载
- **Angular Router**：开放平台路由，`loadComponent` 懒加载
- **Nuxt 文件路由**：官网基于 `pages/` 目录自动生成路由

## 五、HTTP 客户端与请求方式

| 方式 | 应用 |
|------|------|
| **axios** | 商城、后台（实例 + 拦截器 + baseURL）|
| **Angular HttpClient** | 开放平台（HttpParams / HttpHeaders）|
| **fetch API** | 后端调用、帮助中心、营销页 |
| **jQuery.ajax / $.get / $.post / $.getJSON** | 营销活动页 |
| **XMLHttpRequest** | 传统场景演示 |

## 六、代码分割与懒加载形态

| 形态 | 实现 | 位置 |
|------|------|------|
| 路由懒加载 | `() => import()` / `React.lazy` / `loadComponent` | 三端 SPA |
| 动态 import 表达式 | `import(\`./modules/${name}\`)` | 商城模块 |
| `import.meta.glob` | 批量懒加载模块 | 官网 |
| manualChunks | Vite 手动分包（vue/axios vendor） | 商城 |
| splitChunks | Webpack 自动分包（vendors/runtime） | 后台 |
| 懒加载 chunk | 页面级按需加载 | 三端 |

## 七、Source Map 形态

- **独立 .map 文件**：三端 SPA 均配置 `sourcemap: true`，产物含 `.js.map`
- **sourcesContent**：map 内嵌原始源码，可完整还原 TS/Vue/TSX 源码
- **全站统计**：36 个 `.js.map`，sourcesContent 还原 295 个源码文件

## 八、SSR / SSG 形态（官网）

- **服务端渲染（SSR）**：Nuxt 服务端渲染 + 客户端 hydration
- **预渲染（SSG）**：`nuxt generate` 预渲染 11 个路由
- **__NUXT_DATA__**：页面内嵌的序列化数据（script 标签）
- **payload.json**：预渲染数据负载文件
- **hydration chunk**：客户端水合所需 JS

## 九、传统前端形态

| 形态 | 说明 | 位置 |
|------|------|------|
| 内嵌脚本 `<script>` | 倒计时、抢购逻辑 | 营销页 |
| 内嵌 JSON 数据块 | `<script type="application/json">` FAQ 数据 | 帮助中心 |
| jQuery (CDN) | 第三方库 CDN 引用 | 营销页 |
| 原生 JS（IIFE） | 无框架纯 JS | 帮助中心 |
| 事件绑定 | addEventListener / 内联事件 | 帮助中心、营销页 |

## 十、模块化规范

- **ES Modules**：`import/export`（三端 SPA、官网、后端部分）
- **CommonJS**：`require/module.exports`（后端 Express 路由）

## 十一、安全相关技术

| 技术 | 应用 |
|------|------|
| **JWT** | 用户认证，access token + refresh token |
| **bcrypt** | 密码哈希存储 |
| **HMAC-SHA256** | 开放平台接口签名验签（Node crypto + 浏览器 Web Crypto API）|
| **CORS** | 跨域配置 |

## 十二、构建产物资源形态汇总

| 场景 | JS 文件 | source map | 其它资源 |
|------|---------|-----------|----------|
| 商城主站 (Vite) | 15 | 15 | CSS 代码分割 13 个 |
| 管理后台 (Webpack) | 9 | 9 | - |
| 开放平台 (Angular) | 12 | 12 | - |
| 品牌官网 (Nuxt) | 7 | - | 3 个 payload.json |
| 帮助中心 (原生) | 1 | - | 内嵌 JSON + CSS |
| 营销页 (jQuery) | 0（内嵌+CDN） | - | 内嵌脚本 + CSS |

**合计：44 个 JS 文件、36 个 .js.map（还原 295 源码）、42 个后端接口。**
