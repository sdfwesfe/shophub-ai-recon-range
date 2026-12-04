# ShopHub 多场景电商平台 - 部署说明

一套生产级多场景电商平台，覆盖 SPA（Vue/React/Angular）、SSR（Nuxt）、静态文档、传统多页六类站点场景，统一后端 Express + SQLite。

## 目录结构

```
shophub-deploy/
├── apps/
│   ├── api/        # 后端 API (Express + SQLite + JWT + bcrypt)
│   ├── web/        # 商城主站 (Vue 3 + Vite 5 + TS + Pinia)
│   ├── admin/      # 管理后台 (React 18 + Webpack 5 + TS)
│   ├── open/       # 开放平台 (Angular 17)
│   ├── site/       # 品牌官网 (Nuxt 3)
│   ├── help/       # 帮助中心 (原生 HTML + JS)
│   └── campaign/   # 营销活动页 (jQuery + 原生 JS)
├── deploy/
│   ├── nginx.conf             # Nginx 站点配置
│   └── shophub-api.service    # 后端 systemd 服务
├── docs/
│   ├── README.md   # 本文档
│   ├── TECH.md     # 前端 JS 技术栈介绍
│   └── API.md      # 接口清单
└── deploy.sh       # 一键部署脚本
```

## 环境要求

| 依赖 | 版本 | 说明 |
|------|------|------|
| Node.js | >= 18 | 后端 + 前端构建 |
| npm | >= 11 | Nuxt 依赖树需要（脚本会自动升级）|
| nginx | 任意 | 静态托管 + 反向代理 |
| systemd | 任意 | 后端进程守护 |

## 部署步骤

### 方式一：一键部署（推荐）

```bash
# 1. 上传部署包到服务器并解压
tar xzf shophub-deploy.tar.gz
cd shophub-deploy

# 2. 赋予执行权限并运行
chmod +x deploy.sh
bash deploy.sh
```

脚本会自动完成：依赖安装 → 数据库初始化 → 前端构建 → 静态组装 → Nginx 配置 → systemd 服务部署。

### 方式二：手动部署

```bash
# 1. 后端
cd apps/api && npm install && npm run seed && npm start

# 2. 前端构建
cd apps/web    && npm install && npm run build
cd apps/admin  && npm install && npm run build
cd apps/open   && npm install && npm run build
cd apps/site   && npm install && npm run build

# 3. 组装静态目录
mkdir -p /opt/shophub/www
cp -r apps/web/dist/.            /opt/shophub/www/
cp -r apps/admin/dist/.          /opt/shophub/www/admin/
cp -r apps/open/dist/browser/.   /opt/shophub/www/open/
cp -r apps/site/.output/public/. /opt/shophub/www/site/
cp -r apps/help     /opt/shophub/www/help
cp -r apps/campaign /opt/shophub/www/campaign

# 4. 配置 Nginx (见 deploy/nginx.conf) + systemd (见 deploy/shophub-api.service)
```

## 访问入口

| 场景 | 路径 | 技术栈 |
|------|------|--------|
| 商城主站 | `/` | Vue 3 + Vite 5 + TS + Pinia |
| 管理后台 | `/admin/` | React 18 + Webpack 5 + TS |
| 开放平台 | `/open/` | Angular 17 |
| 品牌官网 | `/site/` | Nuxt 3 (SSR/SSG) |
| 帮助中心 | `/help/` | 原生 HTML + JS |
| 营销活动页 | `/campaign/` | jQuery + 原生 JS |
| 后端健康检查 | `/api/v1/health` | Express |

## 账号信息

- 管理后台 / 开放平台：`admin` / `ShopHub@2024`
- 测试用户：`alice` / `ShopHub@2024`、`bob` / `ShopHub@2024`
- 开放平台演示应用：`app_demo2024` / `demo-secret-3f8a2b1c`

## 数据说明

- 数据库：SQLite，位于 `data/shophub.db`（首次 seed 自动生成）
- 种子数据：3 用户、5 分类、12 商品、1 开放应用
- 表结构：users / categories / products / carts / cart_items / orders / order_items / payments / reviews / notifications / audit_logs / open_apps / open_api_logs
