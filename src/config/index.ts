import dotenv from "dotenv";
import { loadEnv, type Env } from "./schema";

dotenv.config();

let cached: Env | null = null;

export function getConfig(): Env {
  if (!cached) {
    cached = loadEnv(process.env);
  }
  return cached;
}

export type { Env } from "./schema";
