import type { FastifyPluginAsync } from "fastify";
import { createOrderSchema, patchStatusSchema } from "@orders/shared";
import { makeOrderService } from "../services/orderService";
import { AppError } from "@orders/shared/errors";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

type OrdersRouteOptions = {
  db: NodePgDatabase<any>;
};

function parseOrderId(rawId: unknown): number {
  const id = Number(rawId);
  if (!Number.isFinite(id) || id <= 0) {
    throw new AppError(400, 1001, "Validation error");
  }

  return id;
}

export const ordersRoutes: FastifyPluginAsync<OrdersRouteOptions> = async (app, opts) => {
  const orderService = makeOrderService(opts.db);

  app.post("/api/orders", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 1001, "Validation error");
    }

    const data = await orderService.create(parsed.data);
    return { ok: true, data };
  });

  app.get("/api/orders/:id", async (req) => {
    const id = parseOrderId((req.params as Record<string, unknown>).id);

    const data = await orderService.get(id);
    return { ok: true, data };
  });

  app.patch("/api/orders/:id/status", async (req) => {
    const id = parseOrderId((req.params as Record<string, unknown>).id);

    const parsed = patchStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 1001, "Validation error");
    }

    const data = await orderService.patchStatus(id, parsed.data);
    return { ok: true, data };
  });
};
