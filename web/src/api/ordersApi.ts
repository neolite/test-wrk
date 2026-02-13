import type { CreateOrderInput, OrderStatus } from "@orders/shared";

export type CreatedOrder = {
  id: number;
  status: OrderStatus;
};

export type OrderDetails = {
  id: number;
  customer_email: string;
  status: OrderStatus;
  created_at: string;
  items: Array<{ sku: string; qty: number }>;
};

type ApiError = {
  ok: false;
  error_code: number;
  message: string;
};

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, "") ?? "";

async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const payload = (await response.json()) as { ok: true; data: T } | ApiError;

  if (!response.ok || payload.ok === false) {
    throw new Error(payload.ok === false ? payload.message : "Request failed");
  }

  return payload.data;
}

export function createOrder(payload: CreateOrderInput): Promise<CreatedOrder> {
  return requestApi<CreatedOrder>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getOrderById(id: number): Promise<OrderDetails> {
  return requestApi<OrderDetails>(`/api/orders/${id}`);
}

export function patchOrderStatus(id: number, status: OrderStatus): Promise<OrderDetails> {
  return requestApi<OrderDetails>(`/api/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
