import { z } from "zod";

export const onboardingBodySchema = z.object({
  firstName: z.string().trim().min(1, "firstName is required"),
  lastName: z.string().trim().min(1, "lastName is required"),
  email: z.string().trim().email("email must be valid"),
});

export type OnboardingPayload = z.infer<typeof onboardingBodySchema>;
