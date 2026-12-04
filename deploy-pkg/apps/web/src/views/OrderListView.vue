<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { orderApi } from '../api';
import type { Order } from '../types';

const orders = ref<Order[]>([]);

onMounted(async () => {
  const res = await orderApi.list() as any;
  orders.value = res.data.list;
});

const statusMap: Record<string, string> = {
  pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消',
};
</script>

<template>
  <div class="orders">
    <h1>我的订单</h1>
    <div v-if="!orders.length" class="empty">暂无订单</div>
    <RouterLink v-for="o in orders" :key="o.id" :to="`/orders/${o.id}`" class="item">
      <div>
        <div class="no">订单号 {{ o.order_no }}</div>
        <div class="time">{{ o.created_at }}</div>
      </div>
      <div class="amount">¥{{ o.pay_amount }}</div>
      <div class="status">{{ statusMap[o.status] || o.status }}</div>
    </RouterLink>
  </div>
</template>

<style scoped>
.orders { max-width: 900px; margin: 0 auto; padding: 16px; }
.empty { text-align: center; color: #999; padding: 60px; }
.item { display: flex; align-items: center; justify-content: space-between; background: #fff; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
.no { font-weight: 500; }
.time { color: #999; font-size: 12px; margin-top: 4px; }
.amount { color: #e74c3c; font-weight: 600; }
.status { color: #f39c12; }
</style>
