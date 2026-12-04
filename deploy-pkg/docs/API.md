# ShopHub 后端接口清单

共 42 个 REST 接口（前缀 `/api/v1`）。

## 认证 auth

```
POST   /auth/login       登录（返回 JWT + refreshToken）
POST   /auth/register    注册
POST   /auth/refresh     刷新令牌
POST   /auth/logout      登出
GET    /auth/me          当前用户
```

## 商品 / 分类 / 搜索 products

```
GET    /products                     商品列表（分页/筛选/排序）
GET    /products/:id                 商品详情
GET    /products/:id/reviews         商品评价列表
POST   /products/:id/reviews         发表评价
GET    /categories                   分类列表
GET    /categories/:id/products      分类下商品
GET    /search                       关键词搜索
```

## 购物车 cart

```
GET    /cart/               购物车内容
POST   /cart/items          添加购物车项
PUT    /cart/items/:id      更新数量
DELETE /cart/items/:id      删除项
```

## 订单 orders

```
POST   /orders/             创建订单
GET    /orders/             订单列表
GET    /orders/:id          订单详情
POST   /orders/:id/cancel   取消订单
```

## 支付 payments

```
POST   /payments/            创建支付
POST   /payments/notify      支付回调（HMAC-SHA256 验签）
GET    /payments/:orderId    查询支付状态
```

## 管理端 admin

```
GET    /admin/stats                  仪表盘统计
GET    /admin/users                  用户列表
PUT    /admin/users/:id              更新用户
GET    /admin/orders                 订单列表
PUT    /admin/orders/:id/status      更新订单状态
POST   /admin/products               新增商品
PUT    /admin/products/:id           更新商品
GET    /admin/audit-logs             审计日志
```

## 开放平台 open

```
POST   /open/apps                   创建应用
GET    /open/apps                   应用列表
GET    /open/apps/:id               应用详情
POST   /open/apps/:id/reset-secret  重置密钥
DELETE /open/apps/:id               删除应用
GET    /open/catalog                开放接口（HMAC 签名验证）
GET    /open/stats                  调用统计
```

## 其它 misc

```
POST   /upload                      文件上传
GET    /notifications               通知列表
PUT    /notifications/:id/read      标记已读
GET    /health                      健康检查
```

## 接口参数说明

| 参数类型 | 参数 |
|----------|------|
| 路径参数 | `:id`、`:orderId` |
| 查询参数 | `page` `limit` `size` `sort` `order` `category` `status` `keyword` `q` `type` `unread` `minPrice` `maxPrice` `role` `username` `action` `appId` `timestamp` `nonce` `sign` |
| 请求体参数 | `username` `password` `email` `nickname` `refreshToken` `productId` `quantity` `rating` `content` `items` `receiverName` `receiverPhone` `receiverAddress` `remark` `orderId` `channel` `amount` `notifyUrl` `paymentNo` `transactionId` `sign` `appName` `categoryId` `name` `slug` `description` `price` `originalPrice` `stock` `cover` `status` `role` |

## 签名说明（开放平台）

`/open/catalog` 接口采用 HMAC-SHA256 签名鉴权：

```
sign = HMAC-SHA256(appId=<appId>&nonce=<nonce>&timestamp=<timestamp>, appSecret)
```

- 参与签名参数按字典序排序，以 `&` 拼接
- `timestamp` 为毫秒时间戳，5 分钟内有效
- `nonce` 为随机字符串，防重放
- `sign` 输出十六进制小写
