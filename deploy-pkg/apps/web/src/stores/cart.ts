import { defineStore } from 'pinia';
import { cartApi } from '../api';
import type { CartItem } from '../types';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] as CartItem[],
  }),
  getters: {
    count: (state) => state.items.reduce((sum, it) => sum + it.quantity, 0),
    total: (state) => state.items.reduce((sum, it) => sum + it.price * it.quantity, 0),
  },
  actions: {
    async fetch() {
      try {
        const res = await cartApi.list() as any;
        this.items = res.data.items;
      } catch (e) {
        this.items = [];
      }
    },
    async add(productId: number, quantity = 1) {
      await cartApi.add(productId, quantity);
      await this.fetch();
    },
    async update(itemId: number, quantity: number) {
      await cartApi.update(itemId, quantity);
      await this.fetch();
    },
    async remove(itemId: number) {
      await cartApi.remove(itemId);
      await this.fetch();
    },
  },
});
