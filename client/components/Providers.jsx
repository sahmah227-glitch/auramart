"use client";

import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, cartActions } from "@/lib/store";

const KEY = "auramart.bag.v1";

export default function Providers({ children }) {
  const storeRef = useRef(null);
  if (!storeRef.current) storeRef.current = makeStore();
  const store = storeRef.current;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) store.dispatch(cartActions.hydrate(JSON.parse(raw)));
      else store.dispatch(cartActions.hydrate({}));
    } catch {
      store.dispatch(cartActions.hydrate({}));
    }
    const unsubscribe = store.subscribe(() => {
      const { items, promo } = store.getState().cart;
      window.localStorage.setItem(KEY, JSON.stringify({ items, promo }));
    });
    return unsubscribe;
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
