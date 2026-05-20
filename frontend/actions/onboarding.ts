"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { OnboardingPayload } from "@/types";

export const completeOnboarding = async (
  data: OnboardingPayload
): Promise<{ success: boolean }> => {
  return apiFetch<{ success: boolean }>(ROUTES.API_ONBOARDING, {
    method: "POST",
    body: data,
  });
};
