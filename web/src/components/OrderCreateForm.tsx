import { useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrderSchema, type CreateOrderInput } from "@orders/shared";

type OrderCreateFormProps = {
  onCreate: (values: CreateOrderInput) => Promise<boolean>;
};

export function OrderCreateForm({ onCreate }: OrderCreateFormProps) {
  const [newSku, setNewSku] = useState("");
  const [newQty, setNewQty] = useState<number>(1);
  const [newItemError, setNewItemError] = useState("");
  const newSkuInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<CreateOrderInput>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      customer_email: "",
      items: [],
    },
  });

  const { fields, prepend, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  function addItemToList() {
    const sku = newSku.trim();
    if (!sku) {
      setNewItemError("Введите SKU");
      return;
    }

    if (!Number.isInteger(newQty) || newQty <= 0) {
      setNewItemError("Qty должен быть больше 0");
      return;
    }

    prepend({ sku, qty: newQty }, { shouldFocus: false });
    setNewSku("");
    setNewQty(1);
    setNewItemError("");
    form.clearErrors("items");
    newSkuInputRef.current?.focus();
  }

  const submitOrder = form.handleSubmit(async (values) => {
    const isSuccess = await onCreate(values);
    if (isSuccess) {
      form.reset({ customer_email: "", items: [] });
      setNewSku("");
      setNewQty(1);
      setNewItemError("");
    }
  });

  const isSubmitting = form.formState.isSubmitting;
  const hasItems = fields.length > 0;

  return (
    <form className="min-w-0 space-y-4" onSubmit={submitOrder}>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold text-slate-900">Email клиента</span>
        <input
          type="email"
          placeholder="client@example.com"
          className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-base outline-none ring-0 transition focus:border-blue-600 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.2)]"
          disabled={isSubmitting}
          {...form.register("customer_email")}
        />
        <small className="min-h-4 text-xs font-medium text-rose-700">{form.formState.errors.customer_email?.message}</small>
      </label>

      <h2 className="text-lg font-bold text-slate-900">Позиции</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_84px_auto] sm:items-end">
        <label className="grid min-w-0 gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">SKU</span>
          <input
            type="text"
            placeholder="ABC-001"
            value={newSku}
            ref={newSkuInputRef}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-base outline-none ring-0 transition focus:border-blue-600 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.2)]"
            disabled={isSubmitting}
            onChange={(event) => setNewSku(event.target.value)}
          />
        </label>

        <label className="grid w-[84px] gap-1.5 sm:justify-self-start">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Qty</span>
          <input
            type="number"
            min={1}
            step={1}
            value={newQty}
            className="h-11 w-[84px] rounded-xl border border-slate-300 bg-white px-2 text-sm outline-none ring-0 transition focus:border-blue-600 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.2)]"
            disabled={isSubmitting}
            onChange={(event) => setNewQty(Number(event.target.value))}
          />
        </label>

        <button
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-slate-200 md:self-end"
          type="button"
          onClick={addItemToList}
          disabled={isSubmitting}
        >
          Добавить
        </button>
      </div>

      <small className="block min-h-4 text-xs font-medium text-rose-700">{newItemError}</small>

      <div className="grid gap-3">
        {fields.map((field, index) => (
          <div
            className="grid grid-cols-1 gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2 md:grid-cols-[minmax(0,1fr)_96px_auto] md:items-center md:gap-4"
            key={field.id}
          >
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">SKU</span>
              <strong className="block truncate text-sm text-slate-900">{field.sku}</strong>
            </div>

            <div className="w-[96px]">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Qty</span>
              <strong className="block text-sm text-slate-900">{field.qty}</strong>
            </div>

            <button
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-700 transition hover:-translate-y-0.5 hover:bg-rose-100"
              type="button"
              onClick={() => remove(index)}
              disabled={isSubmitting}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>

      <small className="block min-h-4 text-xs font-medium text-rose-700">{form.formState.errors.items?.message}</small>

      <div className="flex justify-end">
        <button
          className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-700 to-blue-800 px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          type="submit"
          disabled={isSubmitting || !hasItems}
          title={!hasItems ? "Добавьте хотя бы один SKU" : undefined}
        >
          {isSubmitting ? "Создание..." : "Создать заказ"}
        </button>
      </div>
    </form>
  );
}
