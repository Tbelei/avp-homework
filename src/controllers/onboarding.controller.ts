import type { Request, Response, NextFunction } from "express";
import { forwardOnboardingToIngest } from "../services/ingest.service";
import { logger } from "../utils/logger";
import { OnboardingLogStep } from "../utils/onboardingLogStep";
import { onboardingBodySchema } from "../utils/onboardingSchema";

export function createOnboardingHandler() {
  return async function onboardingHandler(req: Request, res: Response, next: NextFunction) {
    const log = (req.log ?? logger).child({ route: "onboarding" });

    log.info({ step: OnboardingLogStep.Recv, ct: req.headers["content-type"] }, "recv");

    const parsed = onboardingBodySchema.safeParse(req.body);

    if (!parsed.success) {
      log.warn(
        { step: OnboardingLogStep.Reject, issues: parsed.error.flatten().fieldErrors },
        "reject"
      );
      res.status(400).json({
        error: "Invalid body",
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const payload = parsed.data;
    const domain = payload.email.includes("@") ? payload.email.split("@")[1] : undefined;

    log.info({ step: OnboardingLogStep.Parsed, domain }, "parsed");

    try {
      const result = await forwardOnboardingToIngest(log, payload);
      const ok = result.status >= 200 && result.status < 300;

      log.info({ step: OnboardingLogStep.Done, status: result.status, ok }, "done");

      res.status(ok ? 200 : 502).json({
        ok,
        downstream: { status: result.status, statusText: result.statusText },
      });
    } catch {
      next(new Error("Downstream ingest unavailable"));
    }
  };
}
