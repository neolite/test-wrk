import Fastify from "fastify";
import { ordersRoutes } from "./routes/orders";
import { sql } from "drizzle-orm";
import { db } from "./db/client";

const app = Fastify({
  logger: true,
  bodyLimit: 128 * 1024, // 128KB
});

await app.register(import("@fastify/rate-limit"), {
  max: 200,
  timeWindow: "1 minute",
});
// per-route overrides через route.config.rateLimit (см. ordersRoutes)
 // rate-limit plugin usage  [oai_citation:5‡GitHub](https://github.com/fastify/fastify-rate-limit?utm_source=chatgpt.com)

app.get("/api/health", async () => ({ ok: true }));

app.get("/api/db-ping", async () => {
  await db.execute(sql`select 1`);
  return { ok: true };
});

await app.register(ordersRoutes);

await app.listen({ port: Number(process.env.PORT ?? 3000), host: "0.0.0.0" });