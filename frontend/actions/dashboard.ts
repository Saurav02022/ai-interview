"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import { revalidatePath } from "next/cache";
import type {
  Availability,
  BookingWithInterviewee,
  InterviewerStats,
  Payout,
} from "@/types";

export interface SetAvailabilityPayload {
  startTime: string;
  endTime: string;
}

export interface WithdrawalPayload {
  credits: number;
  paymentMethod: string;
  paymentDetail: string;
}

export interface WithdrawalResult {
  success: boolean;
  netAmount: number;
}

export const setAvailability = async (
  payload: SetAvailabilityPayload
): Promise<{ success: boolean }> => {
  const result = await apiFetch<{ success: boolean }>(ROUTES.API_AVAILABILITY, {
    method: "POST",
    body: payload,
  });
  revalidatePath("/dashboard");
  return result;
};

export const getAvailability = async (): Promise<Availability | null> => {
  try {
    const data = await apiFetch<{ availability: Availability }>(ROUTES.API_AVAILABILITY);
    return data.availability ?? null;
  } catch {
    return null;
  }
};

export const getInterviewerAppointments = async (): Promise<BookingWithInterviewee[]> => {
  try {
    const data = await apiFetch<{ appointments: BookingWithInterviewee[] }>(
      ROUTES.API_DASHBOARD_APPOINTMENTS
    );
    return data.appointments ?? [];
  } catch {
    return [];
  }
};

export const getInterviewerStats = async (): Promise<InterviewerStats> => {
  return apiFetch<InterviewerStats>(ROUTES.API_DASHBOARD_STATS);
};

export const requestWithdrawal = async (
  payload: WithdrawalPayload
): Promise<WithdrawalResult> => {
  const result = await apiFetch<WithdrawalResult>(ROUTES.API_WITHDRAWAL, {
    method: "POST",
    body: payload,
  });
  revalidatePath("/dashboard");
  return result;
};

export const getWithdrawalHistory = async (): Promise<Payout[]> => {
  try {
    const data = await apiFetch<{ history: Payout[] }>(ROUTES.API_WITHDRAWAL_HISTORY);
    return data.history ?? [];
  } catch {
    return [];
  }
};
