<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { orderApi, paymentApi } from '../api';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const cart = useCartStore();
const receiverName = ref('');
const receiverPhone = ref('');
const receiverAddress = ref('');
const remark = ref('');

async function submit() {
  const items = cart.items.map(it => ({ productId: it.product_id, quantity: it.quantity }));
  const res = await orderApi.create({
    items,
    receiverName: receiverName.value,
    receiverPhone: receiverPhone.value,
    receiverAddress: receiverAddress.value,
    remark: remark.value,
  }) as any;
  const order = res.data.order;
  await paymentApi.create({ orderId: order.id, channel: 'alipay' });
  await cart.fetch();
  router.push(`/orders/${order.id}`);
}
</script>

<template>
  <div class="checkout">
    <h1>确认订单</h1>
    <div class="form">
      <label>收货人 <input v-model="receiverName" placeholder="姓名" /></label>
      <label>手机号 <input v-model="receiverPhone" placeholder="手机号" /></label>
      <label>收货地址 <input v-model="receiverAddress" placeholder="详细地址" /></label>
      <label>备注 <input v-model="remark" placeholder="选填" /></label>
    </div>
    <div class="summary">
      <p>商品金额: ¥{{ cart.total.toFixed(2) }}</p>
      <p>运费: ¥0.00</p>
      <p>应付总额: <b>¥{{ cart.total.toFixed(2) }}</b></p>
    </div>
    <button class="btn-primary" @click="submit">提交订单并支付</button>
  </div>
</template>

<style scoped>
.checkout { max-width: 700px; margin: 0 auto; padding: 16px; }
.form { background: #fff; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.form label { display: flex; gap: 12px; align-items: center; }
.form input { flex: 1; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; }
.summary { background: #fff; border-radius: 12px; padding: 20px; margin: 16px 0; }
.summary b { color: #e74c3c; font-size: 20px; }
.btn-primary { width: 100%; padding: 12px; background: #e74c3c; color: #fff; border: none; border-radius: 6px; font-size: 16px; }
</style>
