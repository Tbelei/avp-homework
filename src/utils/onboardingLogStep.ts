/** Log `step` values for POST /onboarding (stable for queries / dashboards). */
export enum OnboardingLogStep {
  Recv = "recv",
  Reject = "reject",
  Parsed = "parsed",
  Done = "done",
}
