"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { InterviewerUser } from "@/types";

export const getInterviewers = async (): Promise<InterviewerUser[]> => {
  try {
    const data = await apiFetch<{ interviewers: InterviewerUser[] }>(ROUTES.API_INTERVIEWERS);
    return data.interviewers ?? [];
  } catch {
    return [];
  }
};
