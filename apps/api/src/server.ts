import { createLogger } from "@tbd/observability";
import { buildApp } from "./app.js";
import { loadApiEnv } from "./config/env.js";

const config = loadApiEnv();
const logger = createLogger({ module: "api.server", minLevel: config.LOG_LEVEL });
const app = buildApp(config, { logger });

try {
  await app.listen({ host: config.API_HOST, port: config.API_PORT });
  logger.info("api.started", {
    host: config.API_HOST,
    port: config.API_PORT,
    nodeEnv: config.NODE_ENV,
    accountStore: "in-memory-reference",
  });
} catch (error) {
  logger.error("api.start_failed", { error });
  process.exitCode = 1;
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void app
      .close()
      .catch((error: unknown) => logger.error("api.stop_failed", { error }))
      .finally(() => {
        process.exit(0);
      });
  });
}
