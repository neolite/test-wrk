import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { toErrorResponse } from "@orders/shared/errors";
import { db as defaultDb } from "./db/client";
import { ordersRoutes } from "./routes/orders";

type BuildAppOptions = {
  db?: NodePgDatabase<any>;
};

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const db = options.db ?? defaultDb;

  const app = Fastify({
    logger: true,
    bodyLimit: 128 * 1024,
  });

  app.setErrorHandler((error, _request, reply) => {
    const statusCode = (error as { statusCode?: number }).statusCode;
    if (statusCode === 429) {
      return reply.code(429).send({ ok: false, error_code: 1004, message: "Rate limit exceeded" });
    }

    const normalized = toErrorResponse(error);
    return reply.code(normalized.status).send(normalized.body);
  });

  app.register(cors, {
    origin: true,
  });

  app.register(rateLimit, {
    max: 200,
    timeWindow: "1 minute",
  });

  app.get("/api/health", async () => ({ ok: true }));

  app.get("/api/db-ping", async () => {
    await db.execute(sql`select 1`);
    return { ok: true };
  });

  app.register(ordersRoutes, { db });

  return app;
}
