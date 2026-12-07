import { app } from "./app.ts";
import { env } from "./config/env.ts";
import { logger } from "./infrastructure/logger.ts";

app.listen(env.PORT, "127.0.0.1", () => {
  logger.info({ port: env.PORT }, "HarvestBridge API listening");
});
