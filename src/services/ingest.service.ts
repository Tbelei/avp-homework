import axios, { type AxiosError } from "axios";
import type { Logger } from "pino";
import { getConfig } from "../config";
import type { OnboardingPayload } from "../utils/onboardingSchema";

export interface IngestResult {
  status: number;
  statusText?: string;
  data?: unknown;
}

export async function forwardOnboardingToIngest(
  log: Logger,
  payload: OnboardingPayload
): Promise<IngestResult> {
  const { INGEST_URL } = getConfig();

  log.info({ step: "fwd", url: INGEST_URL }, "ingest POST");

  try {
    const response = await axios.post(INGEST_URL, payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 10_000,
      validateStatus: () => true,
    });

    log.info({ step: "ingest", status: response.status, st: response.statusText }, "ingest resp");

    return {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    };
  } catch (err) {
    const ax = err as AxiosError;
    log.error({ step: "fwd_err", code: ax.code, msg: ax.message }, "ingest unreachable");
    throw err;
  }
}
