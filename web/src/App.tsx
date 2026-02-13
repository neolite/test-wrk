import { useState } from "react";
import type { CreateOrderInput, OrderStatus } from "@orders/shared";
import { createOrder, getOrderById, patchOrderStatus, type CreatedOrder, type OrderDetails } from "./api/ordersApi";
import { OrderCreateForm } from "./components/OrderCreateForm";
import { OrderResult } from "./components/OrderResult";
import "./App.css";

function App() {
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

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

    try {
      const updated = await patchOrderStatus(createdOrder.id, status);

      setOrderDetails(updated);
      setCreatedOrder({ id: updated.id, status: updated.status });
      setSuccessMessage(`Статус заказа #${updated.id} обновлен на ${updated.status}.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Не удалось обновить статус");
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  return (
    <main className="page">
      <section className="panel">
        <h1>Create order</h1>
        <p className="subtle">Мини-форма для тестового задания: создание заказа и обновление статуса.</p>

        <OrderCreateForm onCreate={handleCreate} />

        {successMessage && <p className="message success">{successMessage}</p>}
        {errorMessage && <p className="message error">{errorMessage}</p>}
      </section>

      {createdOrder && (
        <OrderResult
          createdOrder={createdOrder}
          orderDetails={orderDetails}
          isUpdatingStatus={isUpdatingStatus}
          onUpdateStatus={updateStatus}
        />
      )}
    </main>
  );
}

export default App;
