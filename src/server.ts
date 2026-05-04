import "./db/sequelize";
import { createApp } from "./app";
import { getConfig } from "./config";
import { logger } from "./utils/logger";

const { PORT } = getConfig();
const app = createApp();

app.listen(PORT, () => {
  logger.info(
    {
      step: "server_started",
      port: PORT,
      routes: ["GET /health", "POST /onboarding"],
    },
    "HTTP server listening"
  );
});
