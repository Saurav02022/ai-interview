"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import { revalidatePath } from "next/cache";
import type { InterviewerUser } from "@/types";

export interface BookSlotPayload {
  interviewerId: string;
  startTime: string;
  endTime: string;
}

export interface BookSlotResult {
  success: boolean;
  bookingId: string;
  streamCallId: string;
}

export const getInterviewerProfile = async (
  interviewerId: string
): Promise<InterviewerUser | null> => {
  try {
    const data = await apiFetch<{ interviewer: InterviewerUser }>(
      ROUTES.API_INTERVIEWER_PROFILE(interviewerId)
    );
    return data.interviewer ?? null;
  } catch {
    return null;
  }
};

export const bookSlot = async (payload: BookSlotPayload): Promise<BookSlotResult> => {
  const result = await apiFetch<BookSlotResult>(ROUTES.API_BOOK_SLOT, {
    method: "POST",
    body: payload,
  });
  revalidatePath(`/interviewers/${payload.interviewerId}`);
  revalidatePath("/dashboard");
  return result;
};
