import { configureStore, createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], hydrated: false, promo: null, shippingMethod: "standard" },
  reducers: {
    hydrate(state, action) {
      state.items = action.payload?.items || [];
      state.promo = action.payload?.promo || null;
      state.hydrated = true;
    },
    add(state, action) {
      const { slug, size, colour } = action.payload;
      const line = state.items.find((i) => i.slug === slug && i.size === size && i.colour === colour);
      if (line) {
        line.qty = Math.min(10, line.qty + action.payload.qty);
      } else {
        state.items.push({ ...action.payload });
      }
    },
    setQty(state, action) {
      const { slug, size, colour, qty } = action.payload;
      const line = state.items.find((i) => i.slug === slug && i.size === size && i.colour === colour);
      if (line) line.qty = Math.max(1, Math.min(10, qty));
    },
    remove(state, action) {
      const { slug, size, colour } = action.payload;
      state.items = state.items.filter((i) => !(i.slug === slug && i.size === size && i.colour === colour));
    },
    clear(state) {
      state.items = [];
      state.promo = null;
    },
    setPromo(state, action) {
      state.promo = action.payload;
    },
    setShipping(state, action) {
      state.shippingMethod = action.payload;
    },
  },
});

export const cartActions = cartSlice.actions;

export const selectCart = (state) => state.cart;
export const selectCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (state) => state.cart.items.reduce((n, i) => n + i.price * i.qty, 0);

export function makeStore() {
  return configureStore({
    reducer: { cart: cartSlice.reducer },
  });
}
