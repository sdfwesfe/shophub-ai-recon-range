import { defineStore } from 'pinia';
import { authApi } from '../api';
import type { User } from '../types';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('shophub_token') || '',
    user: null as User | null,
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
  },
  actions: {
    async login(username: string, password: string) {
      const res = await authApi.login(username, password) as any;
      this.token = res.data.token;
      this.user = res.data.user;
      localStorage.setItem('shophub_token', res.data.token);
    },
    async fetchMe() {
      if (!this.token) return;
      try {
        const res = await authApi.me() as any;
        this.user = res.data.user;
      } catch (e) {
        this.logout();
      }
    },
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('shophub_token');
    },
  },
});
