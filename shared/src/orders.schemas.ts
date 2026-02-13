import { z } from "zod";

export const orderStatusSchema = z.enum(["new", "processed", "canceled"]);

export const createOrderSchema = z.object({
  customer_email: z.string().trim().toLowerCase().email(),
  items: z.array(
    z.object({
      sku: z.string().trim().min(1).max(128),
      qty: z.number().int().positive(),
    }),
  ).min(1),
});

export const patchStatusSchema = z.object({
  status: orderStatusSchema,
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PatchStatusInput = z.infer<typeof patchStatusSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;