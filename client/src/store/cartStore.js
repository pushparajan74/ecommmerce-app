import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addToCart: (product, qty = 1) => {
        const items = get().items;
        const existItem = items.find((x) => x._id === product._id);
        
        if (existItem) {
          set({
            items: items.map((x) => 
              x._id === existItem._id ? { ...existItem, quantity: existItem.quantity + qty } : x
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity: qty }] });
        }
      },

      removeFromCart: (id) => {
        set({ items: get().items.filter((x) => x._id !== id) });
      },

      updateQuantity: (id, quantity) => {
        set({
          items: get().items.map((x) => (x._id === id ? { ...x, quantity } : x)),
        });
      },

      clearCart: () => set({ items: [] }),

      totalPrice: () => {
        return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
