import {
  pgEnum, pgTable,
  bigserial, bigint,
  varchar, integer,
  timestamp, index,
} from "drizzle-orm/pg-core";

export const orderStatus = pgEnum("order_status", ["new", "processed", "canceled"]);

export const orders = pgTable("orders", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  customerEmail: varchar("customer_email", { length: 254 }).notNull(),
  status: orderStatus("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable(
  "order_items",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    orderId: bigint("order_id", { mode: "number" })
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    sku: varchar("sku", { length: 128 }).notNull(),
    qty: integer("qty").notNull(),
  },
  (t) => ({
    byOrder: index("order_items_order_id_idx").on(t.orderId),
  }),
);