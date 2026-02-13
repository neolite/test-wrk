import type { OrderStatus } from "@orders/shared";
import type { CreatedOrder, OrderDetails } from "../api/ordersApi";

type OrderResultProps = {
  createdOrder: CreatedOrder;
  orderDetails: OrderDetails | null;
  isUpdatingStatus: boolean;
  updatingTo: OrderStatus | null;
  onUpdateStatus: (status: OrderStatus) => Promise<void>;
};

export function OrderResult({
  createdOrder,
  orderDetails,
  isUpdatingStatus,
  updatingTo,
  onUpdateStatus,
}: OrderResultProps) {
  return (
    <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <h2 className="text-xl font-bold text-slate-900">Результат создания</h2>
      <p className="mt-2 text-sm text-slate-700">
        ID: <strong className="text-slate-900">{createdOrder.id}</strong>
      </p>
      <p className="text-sm text-slate-700">
        Статус: <strong className="text-slate-900">{createdOrder.status}</strong>
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={() => onUpdateStatus("processed")}
          disabled={isUpdatingStatus}
        >
          {isUpdatingStatus && updatingTo === "processed" ? "Обновление..." : "Сделать processed"}
        </button>
        <button
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-400 bg-slate-700 px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={() => onUpdateStatus("canceled")}
          disabled={isUpdatingStatus}
        >
          {isUpdatingStatus && updatingTo === "canceled" ? "Обновление..." : "Сделать canceled"}
        </button>
      </div>

      {orderDetails && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-base font-bold text-slate-900">Детали заказа</h3>
          <p className="mt-1 text-sm text-slate-700">Email: {orderDetails.customer_email}</p>
          <p className="text-sm text-slate-700">Создан: {new Date(orderDetails.created_at).toLocaleString()}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-900">
            {orderDetails.items.map((item, index) => (
              <li key={`${item.sku}-${index}`}>
                {item.sku} x {item.qty}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
