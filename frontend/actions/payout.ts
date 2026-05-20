"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";

export interface ApprovePayoutPayload {
  payoutId: string;
  adminPassword: string;
}

export interface ApprovePayoutResult {
  success: boolean;
}

export const approvePayout = async ({
  payoutId,
  adminPassword,
}: ApprovePayoutPayload): Promise<ApprovePayoutResult> => {
  return apiFetch<ApprovePayoutResult>(ROUTES.API_PAYOUT_APPROVE(payoutId), {
    method: "POST",
    body: { adminPassword },
  });
};
