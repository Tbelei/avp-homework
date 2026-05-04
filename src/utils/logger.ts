import pino from "pino";
import { getConfig } from "../config";

const { NODE_ENV, LOG_LEVEL } = getConfig();

export const logger = pino({
  level: LOG_LEVEL,
  ...(NODE_ENV === "development"
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }
    : {}),
});

export type Logger = typeof logger;
