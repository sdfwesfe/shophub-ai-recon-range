<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { notificationApi } from '../api';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const notifications = ref<any[]>([]);

onMounted(async () => {
  try {
    const res = await notificationApi.list() as any;
    notifications.value = res.data.list;
  } catch (e) {}
});
</script>

<template>
  <div class="profile">
    <h1>个人中心</h1>
    <div class="box">
      <p>用户名: {{ auth.user?.username }}</p>
      <p>昵称: {{ auth.user?.nickname }}</p>
      <p>邮箱: {{ auth.user?.email }}</p>
    </div>
    <div class="box">
      <h2>消息通知</h2>
      <div v-for="n in notifications" :key="n.id" class="notif">
        <strong>{{ n.title }}</strong>
        <span :class="{ unread: !n.read }">{{ n.read ? '已读' : '未读' }}</span>
        <p>{{ n.content }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile { max-width: 800px; margin: 0 auto; padding: 16px; }
.box { background: #fff; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
.box p { margin: 6px 0; }
.notif { padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
.unread { color: #e74c3c; }
</style>
