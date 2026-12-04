/**
 * ShopHub 种子数据
 */
const bcrypt = require('bcryptjs');
const db = require('./db');

function seed() {
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount > 0) {
    console.log('[seed] 数据已存在, 跳过');
    return;
  }

  const hash = bcrypt.hashSync('ShopHub@2024', 10);

  const insertUser = db.prepare('INSERT INTO users (username, email, password_hash, nickname, role) VALUES (?, ?, ?, ?, ?)');
  insertUser.run('admin', 'admin@shophub.cn', hash, '平台管理员', 'admin');
  insertUser.run('alice', 'alice@shophub.cn', hash, 'Alice', 'customer');
  insertUser.run('bob', 'bob@shophub.cn', hash, 'Bob', 'customer');

  const insertCategory = db.prepare('INSERT INTO categories (name, slug, icon, sort) VALUES (?, ?, ?, ?)');
  const categories = [
    ['手机数码', 'digital', '📱', 1],
    ['电脑办公', 'computer', '💻', 2],
    ['服饰鞋包', 'fashion', '👕', 3],
    ['家居生活', 'home', '🏠', 4],
    ['美妆个护', 'beauty', '💄', 5],
  ];
  categories.forEach(c => insertCategory.run(...c));

  const insertProduct = db.prepare(`INSERT INTO products
    (category_id, name, slug, description, price, original_price, stock, cover, status, sales)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const products = [
    [1, '星耀 X90 5G 智能手机', 'stellar-x90', '6.78英寸曲面屏，1亿像素主摄，5000mAh大电池', 4299, 4599, 200, 'https://img.shophub.cn/p/x90.jpg', 'on_sale', 1560],
    [1, '星耀 X90 Pro 旗舰版', 'stellar-x90-pro', '骁龙旗舰芯片，2K屏，潜望长焦', 5999, 6499, 120, 'https://img.shophub.cn/p/x90pro.jpg', 'on_sale', 980],
    [1, '无线蓝牙降噪耳机 AirSound', 'airsound-buds', '主动降噪，40小时续航', 699, 899, 500, 'https://img.shophub.cn/p/airsound.jpg', 'on_sale', 3200],
    [2, '轻薄本 AirBook 14', 'airbook-14', '14英寸 2.8K 屏，1.29kg 轻薄机身', 5499, 5999, 80, 'https://img.shophub.cn/p/airbook14.jpg', 'on_sale', 640],
    [2, '工作站 ProStation 16', 'prostation-16', '16英寸，32G内存，RTX显卡', 12999, 13999, 30, 'https://img.shophub.cn/p/prostation16.jpg', 'on_sale', 120],
    [2, '机械键盘 K870', 'kb-k870', '87键，热插拔轴体，RGB背光', 399, 499, 300, 'https://img.shophub.cn/p/k870.jpg', 'on_sale', 2100],
    [3, '经典纯棉圆领T恤', 'tee-classic', '100%纯棉，多色可选', 99, 129, 1000, 'https://img.shophub.cn/p/tee.jpg', 'on_sale', 5600],
    [3, '轻量跑鞋 Runner Pro', 'runner-pro', '缓震回弹，透气网面', 459, 599, 600, 'https://img.shophub.cn/p/runner.jpg', 'on_sale', 2400],
    [3, '商务双肩包 CityPack', 'citypack', '15.6英寸电脑仓，防泼水', 259, 359, 400, 'https://img.shophub.cn/p/citypack.jpg', 'on_sale', 1300],
    [4, '智能扫地机器人 CleanBot', 'cleanbot', '激光导航，自动集尘', 1999, 2499, 150, 'https://img.shophub.cn/p/cleanbot.jpg', 'on_sale', 780],
    [4, '空气净化器 PureAir', 'pureair', 'HEPA滤网，静音运行', 1299, 1599, 90, 'https://img.shophub.cn/p/pureair.jpg', 'on_sale', 460],
    [5, '保湿精华液 30ml', 'essence-30', '玻尿酸保湿，敏感肌可用', 269, 329, 800, 'https://img.shophub.cn/p/essence.jpg', 'on_sale', 4200],
  ];
  products.forEach(p => insertProduct.run(...p));

  // 演示开放平台应用 (绑定 admin)
  const admin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  const insertApp = db.prepare('INSERT INTO open_apps (user_id, app_name, app_id, app_secret) VALUES (?, ?, ?, ?)');
  insertApp.run(admin.id, '商城数据接入', 'app_demo2024', 'demo-secret-3f8a2b1c');

  console.log('[seed] 种子数据写入完成: 3 用户, 5 分类, 12 商品, 1 开放应用');
}

seed();
