<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { orderApi, paymentApi } from '../api';

const route = useRoute();
const order = ref<any>(null);
const items = ref<any[]>([]);
const payment = ref<any>(null);

onMounted(async () => {
  const res = await orderApi.detail(route.params.id as string) as any;
  order.value = res.data.order;
  items.value = res.data.items;
  try {
    const p = await paymentApi.query(order.value.id) as any;
    payment.value = p.data.payment;
  } catch (e) {}
});

async function pay() {
  const res = await paymentApi.create({ orderId: order.value.id, channel: 'alipay' }) as any;
  payment.value = res.data.payment;
}

async function cancel() {
  await orderApi.cancel(order.value.id);
  const res = await orderApi.detail(order.value.id) as any;
  order.value = res.data.order;
}

const statusMap: Record<string, string> = {
  pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消',
};
</script>

<template>
  <div class="odetail" v-if="order">
    <h1>订单详情</h1>
    <div class="box">
      <p>订单号: {{ order.order_no }}</p>
      <p>状态: {{ statusMap[order.status] || order.status }}</p>
      <p>金额: ¥{{ order.pay_amount }}</p>
      <p>收货人: {{ order.receiver_name }} {{ order.receiver_phone }}</p>
      <p>地址: {{ order.receiver_address }}</p>
      <p v-if="payment">支付单号: {{ payment.payment_no }} ({{ payment.status }})</p>
    </div>
    <div class="items">
      <div v-for="it in items" :key="it.id" class="item">
        <img :src="it.product_cover" />
        <span>{{ it.product_name }}</span>
        <span>¥{{ it.price }} × {{ it.quantity }}</span>
      </div>
    </div>
    <div class="actions">
      <button v-if="order.status === 'pending'" @click="pay">立即支付</button>
      <button v-if="order.status === 'pending'" @click="cancel">取消订单</button>
    </div>
  </div>
</template>

<style scoped>
.odetail { max-width: 800px; margin: 0 auto; padding: 16px; }
.box { background: #fff; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
.box p { margin: 6px 0; }
.items { background: #fff; border-radius: 12px; padding: 16px; }
.item { display: flex; align-items: center; gap: 12px; padding: 8px 0; }
.item img { width: 48px; height: 48px; background: #f5f5f5; border-radius: 6px; }
.item span:nth-child(2) { flex: 1; }
.actions { margin-top: 16px; display: flex; gap: 12px; }
.actions button { padding: 10px 24px; border: 1px solid #ddd; background: #fff; border-radius: 6px; }
.actions button:first-child { background: #e74c3c; color: #fff; border: none; }
</style>
