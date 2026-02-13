import { useState } from "react";
import type { CreateOrderInput, OrderStatus } from "@orders/shared";
import { createOrder, getOrderById, patchOrderStatus, type CreatedOrder, type OrderDetails } from "./api/ordersApi";
import { OrderCreateForm } from "./components/OrderCreateForm";
import { OrderResult } from "./components/OrderResult";

function App() {
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updatingTo, setUpdatingTo] = useState<OrderStatus | null>(null);

  async function handleCreate(values: CreateOrderInput): Promise<boolean> {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const created = await createOrder(values);

      setCreatedOrder(created);

      const details = await getOrderById(created.id);
      setOrderDetails(details);

      setSuccessMessage(`Заказ #${created.id} успешно создан.`);
      return true;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Не удалось создать заказ");
      return false;
    }
  }

  async function updateStatus(status: OrderStatus): Promise<void> {
    if (!createdOrder) return;

    setErrorMessage("");
    setSuccessMessage("");
    setIsUpdatingStatus(true);
    setUpdatingTo(status);

    try {
      const updated = await patchOrderStatus(createdOrder.id, status);

      setOrderDetails(updated);
      setCreatedOrder({ id: updated.id, status: updated.status });
      setSuccessMessage(`Статус заказа #${updated.id} обновлен на ${updated.status}.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Не удалось обновить статус");
    } finally {
      setIsUpdatingStatus(false);
      setUpdatingTo(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#d4d0c8] py-6">
      <div className="mx-auto grid w-full max-w-4xl gap-3 px-4">
        <section className="border border-[#808080] bg-[#efefef] p-4">
          <OrderCreateForm onCreate={handleCreate} />

          {successMessage && (
            <p className="mt-3 border border-black bg-white px-2 py-1 text-sm text-black">
              {successMessage}
            </p>
          )}
          {errorMessage && (
            <p className="mt-3 border border-black bg-white px-2 py-1 text-sm text-red-700">
              {errorMessage}
            </p>
          )}
        </section>

        {createdOrder && (
          <OrderResult
            createdOrder={createdOrder}
            orderDetails={orderDetails}
            isUpdatingStatus={isUpdatingStatus}
            updatingTo={updatingTo}
            onUpdateStatus={updateStatus}
          />
        )}
      </div>
    </main>
  );
}

export default App;
