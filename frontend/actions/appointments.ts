"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { BookingWithInterviewer } from "@/types";

export const getIntervieweeAppointments = async (): Promise<BookingWithInterviewer[]> => {
  try {
    const data = await apiFetch<{ appointments: BookingWithInterviewer[] }>(ROUTES.API_APPOINTMENTS);
    return data.appointments ?? [];
  } catch {
    return [];
  }
};
