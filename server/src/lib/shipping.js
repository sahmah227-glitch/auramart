export const SHIPPING_METHODS = [
  {
    id: "standard",
    label: "Standard delivery",
    detail: "Cairo & Giza, 2–3 working days. Free over EGP 2,000.",
    fee: 60,
    freeOver: 2000,
  },
  {
    id: "express",
    label: "Express delivery",
    detail: "Cairo & Giza, next working day if ordered before 2pm.",
    fee: 110,
    freeOver: null,
  },
  {
    id: "pickup",
    label: "Collect from the studio",
    detail: "12 Sabry Abou Alam St, Downtown Cairo. Sun–Thu, 11am–7pm.",
    fee: 0,
    freeOver: null,
  },
];

export function shippingCost(methodId, subtotal) {
  const method = SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
  if (method.freeOver && subtotal >= method.freeOver) return 0;
  return method.fee;
}
