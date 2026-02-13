import type { FastifyPluginAsync } from "fastify";
import { createOrderSchema, patchStatusSchema } from "@orders/shared";
import { makeOrderService } from "../services/orderService";
import { db } from "../db/client";
import { toErrorResponse } from "@orders/shared/errors";

export const ordersRoutes: FastifyPluginAsync = async (app) => {
  const orderService = makeOrderService(db);

  app.post("/api/orders", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req, reply) => {
    try {
      const parsed = createOrderSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ ok: false, error_code: 1001, message: "Validation error" });

      const data = await orderService.create(parsed.data);
      return { ok: true, data };
    } catch (e) {
      const er = toErrorResponse(e);
      return reply.code(er.status).send(er.body);
    }
  });

  app.get("/api/orders/:id", async (req, reply) => {
    try {
      const id = Number((req.params as any).id);
      if (!Number.isFinite(id) || id <= 0) return reply.code(400).send({ ok: false, error_code: 1001, message: "Validation error" });

      const data = await orderService.get(id);
      return { ok: true, data };
    } catch (e) {
      const er = toErrorResponse(e);
      return reply.code(er.status).send(er.body);
    }
  });

  app.patch("/api/orders/:id/status", async (req, reply) => {
    try {
      const id = Number((req.params as any).id);
      if (!Number.isFinite(id) || id <= 0) return reply.code(400).send({ ok: false, error_code: 1001, message: "Validation error" });

      const parsed = patchStatusSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ ok: false, error_code: 1001, message: "Validation error" });

      const data = await orderService.patchStatus(id, parsed.data);
      return { ok: true, data };
    } catch (e) {
      const er = toErrorResponse(e);
      return reply.code(er.status).send(er.body);
    }
  });
};