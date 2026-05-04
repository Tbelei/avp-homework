import { Router } from "express";
import { createOnboardingHandler } from "../controllers/onboarding.controller";

export function createOnboardingRouter() {
  const router = Router();
  router.post("/onboarding", createOnboardingHandler());
  return router;
}
