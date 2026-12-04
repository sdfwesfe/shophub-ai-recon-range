#!/usr/bin/env bash
# =============================================================
# ShopHub 多场景电商平台 - 一键部署脚本
# 用法: bash deploy.sh
# 前置: 需 root 权限, 已安装 Node.js (>=18) 与 npm
# =============================================================
set -euo pipefail

WORKDIR="${WORKDIR:-/opt/shophub}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$SCRIPT_DIR"   # 部署包根目录 (含 apps/ deploy/ docs/)

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()  { echo -e "${GREEN}[+]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
err()   { echo -e "${RED}[-]${NC} $1"; }

# ---------- 0. 环境检查 ----------
info "检查运行环境..."
command -v node >/dev/null 2>&1 || { err "未检测到 Node.js, 请先安装 Node.js >= 18"; exit 1; }
command -v npm  >/dev/null 2>&1 || { err "未检测到 npm"; exit 1; }
NODE_MAJOR=$(node -v | sed 's/v\([0-9]*\).*/\1/')
if [ "$NODE_MAJOR" -lt 18 ]; then err "Node.js 版本过低 (>=18 要求), 当前: $(node -v)"; exit 1; fi
info "Node $(node -v) / npm $(npm -v)"

# npm 11+ (Nuxt 依赖树需要, 规避 arborist edgesOut 问题)
NPM_MAJOR=$(npm -v | cut -d. -f1)
if [ "$NPM_MAJOR" -lt 11 ]; then
  warn "npm 版本 < 11, 升级中..."
  npm install -g npm@11 >/dev/null 2>&1 || true
fi

# ---------- 1. 安装后端依赖 + 初始化数据库 ----------
info "安装后端依赖..."
( cd "$SRC_DIR/apps/api" && npm install --no-audit --no-fund )
info "初始化数据库 (种子数据)..."
( cd "$SRC_DIR/apps/api" && npm run seed )

# ---------- 2. 构建前端应用 ----------
info "构建商城主站 (Vue3 + Vite)..."
( cd "$SRC_DIR/apps/web" && npm install --no-audit --no-fund && npm run build )

info "构建管理后台 (React + Webpack)..."
( cd "$SRC_DIR/apps/admin" && npm install --no-audit --no-fund && npm run build )

info "构建开放平台 (Angular)..."
( cd "$SRC_DIR/apps/open" && npm install --no-audit --no-fund && npm run build )

info "构建品牌官网 (Nuxt)..."
( cd "$SRC_DIR/apps/site" && npm install --no-audit --no-fund && npm run build )

# ---------- 3. 组装静态根目录 ----------
info "组装静态根目录 $WORKDIR/www ..."
mkdir -p "$WORKDIR/www"
rm -rf "$WORKDIR/www"/*
cp -r "$SRC_DIR/apps/web/dist/."   "$WORKDIR/www/"
mkdir -p "$WORKDIR/www/admin"
cp -r "$SRC_DIR/apps/admin/dist/."  "$WORKDIR/www/admin/"
mkdir -p "$WORKDIR/www/open"
cp -r "$SRC_DIR/apps/open/dist/browser/." "$WORKDIR/www/open/"
mkdir -p "$WORKDIR/www/site"
cp -r "$SRC_DIR/apps/site/.output/public/." "$WORKDIR/www/site/"
cp -r "$SRC_DIR/apps/help"     "$WORKDIR/www/help"
cp -r "$SRC_DIR/apps/campaign" "$WORKDIR/www/campaign"

# ---------- 4. 部署 Nginx ----------
info "部署 Nginx 配置..."
if command -v nginx >/dev/null 2>&1; then
  sed "s|/opt/shophub/www|$WORKDIR/www|g" "$SRC_DIR/deploy/nginx.conf" > /etc/nginx/sites-available/shophub
  rm -f /etc/nginx/sites-enabled/default
  ln -sf /etc/nginx/sites-available/shophub /etc/nginx/sites-enabled/shophub
  nginx -t && systemctl reload nginx || systemctl restart nginx
else
  warn "未检测到 nginx, 请手动安装并配置 (见 docs/README.md)"
fi

# ---------- 5. 部署后端 systemd 服务 ----------
info "部署后端 systemd 服务..."
sed -e "s|/opt/shophub|$WORKDIR|g" "$SRC_DIR/deploy/shophub-api.service" > /etc/systemd/system/shophub-api.service
systemctl daemon-reload
systemctl enable shophub-api >/dev/null 2>&1 || true
systemctl restart shophub-api
sleep 2

# ---------- 6. 验证 ----------
info "验证服务状态..."
systemctl is-active shophub-api && info "后端服务: active" || err "后端服务启动失败"
curl -sf http://127.0.0.1/api/v1/health >/dev/null 2>&1 && info "健康检查通过" || warn "健康检查未通过"

info "=============================================="
info "部署完成!"
info "  商城主站:    http://<服务器IP>/"
info "  管理后台:    http://<服务器IP>/admin/"
info "  开放平台:    http://<服务器IP>/open/"
info "  品牌官网:    http://<服务器IP>/site/"
info "  帮助中心:    http://<服务器IP>/help/"
info "  营销活动页:  http://<服务器IP>/campaign/"
info "  后端健康:    http://<服务器IP>/api/v1/health"
info "  后台账号:    admin / ShopHub@2024"
info "=============================================="
