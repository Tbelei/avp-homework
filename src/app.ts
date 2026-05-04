import { randomUUID } from "crypto";
import express, { type ErrorRequestHandler } from "express";
import pinoHttp from "pino-http";
import { getConfig } from "./config";
import { createOnboardingRouter } from "./routes/onboarding.routes";
import { logger } from "./utils/logger";

export function createApp() {
  const app = express();
  const { NODE_ENV } = getConfig();

  app.disable("x-powered-by");
  app.use(
    pinoHttp({
      logger,
      genReqId: () => randomUUID(),
      customProps: (req) => ({ reqId: req.id }),
      autoLogging: {
        ignore: (req) => req.url === "/health",
      },
    })
  );
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", env: NODE_ENV });
  });

  app.use(createOnboardingRouter());

  const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    const parseFailed =
      typeof err === "object" &&
      err !== null &&
      "type" in err &&
      (err as { type?: string }).type === "entity.parse.failed";

    req.log?.error({ step: "err", parseFailed, msg: err.message }, "fail");
    if (res.headersSent) return;

    if (parseFailed) {
      res.status(400).json({ error: "Invalid JSON", message: "Body must be valid JSON" });
      return;
    }

    res.status(503).json({
      error: "Service unavailable",
      message: NODE_ENV === "production" ? "Downstream service could not be reached." : err.message,
    });
  };

  app.use(errorHandler);

  return app;
}
