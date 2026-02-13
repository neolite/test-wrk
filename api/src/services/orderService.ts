import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { orders, orderItems } from "../db/schema";
import { AppError } from "@orders/shared/errors";
import { canTransition, type OrderStatus as DomainStatus } from "../domain/status";
import type { CreateOrderInput, PatchStatusInput } from "@orders/shared";

export type OrderDTO = {
  id: number;
  customer_email: string;
  status: DomainStatus;
  created_at: string;
  items: Array<{ id: number; sku: string; qty: number }>;
};

async function getWith(db: NodePgDatabase<any>, id: number): Promise<OrderDTO> {
  const rows = await db
    .select({
      orderId: orders.id,
      email: orders.customerEmail,
      status: orders.status,
      createdAt: orders.createdAt,
      itemId: orderItems.id,
      sku: orderItems.sku,
      qty: orderItems.qty,
    })
    .from(orders)
    .leftJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(eq(orders.id, id));

  if (rows.length === 0) throw new AppError(404, 1002, "Not found");

  const head = rows[0];

  return {
    id: head.orderId!,
    customer_email: head.email!,
    status: head.status as DomainStatus,
    created_at: new Date(head.createdAt as any).toISOString(),
    items: rows
      .filter((r) => r.itemId != null)
      .map((r) => ({ id: r.itemId!, sku: r.sku!, qty: r.qty! })),
  };
}

export function makeOrderService(db: NodePgDatabase<any>) {
  return {
    async create(input: CreateOrderInput) {
      return db.transaction(async (tx) => {
        const [o] = await tx
          .insert(orders)
          .values({ customerEmail: input.customer_email })
          .returning({ id: orders.id, status: orders.status });

        await tx.insert(orderItems).values(
          input.items.map((it) => ({
            orderId: o.id,
            sku: it.sku,
            qty: it.qty,
          })),
        );

        return { id: o.id, status: o.status as DomainStatus };
      });
    },

    async get(id: number) {
      return getWith(db, id);
    },

    async patchStatus(id: number, input: PatchStatusInput) {
      return db.transaction(async (tx) => {
        const [cur] = await tx
          .select({ status: orders.status })
          .from(orders)
          .where(eq(orders.id, id));

        if (!cur) throw new AppError(404, 1002, "Not found");

        const from = cur.status as DomainStatus;
        const to = input.status as DomainStatus;

        if (!canTransition(from, to)) {
          throw new AppError(409, 1003, "Invalid status transition", { from, to });
        }

        await tx.update(orders).set({ status: to }).where(eq(orders.id, id));

        return getWith(tx as any, id);
      });
    },
  };
}