import { request } from "./http";

export const paymentsApi = {
  createIntent: ({ orderId }) =>
    request("/payments/create-intent", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }),

  confirm: ({ orderId, paymentIntentId }) =>
    request("/payments/confirm", {
      method: "POST",
      body: JSON.stringify({ orderId, paymentIntentId }),
    }),
};
