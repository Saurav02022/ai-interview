"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { CallData } from "@/types";

export type CallDataResult = CallData | { error: string };

export const getCallData = async (callId: string): Promise<CallDataResult> => {
  try {
    return await apiFetch<CallData>(ROUTES.API_CALL(callId));
  } catch {
    return { error: "Call not found" };
  }
};
