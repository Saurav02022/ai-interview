"use server";

import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import type { HeaderUser } from "@/types";

export const getCurrentUser = async (): Promise<HeaderUser | null> => {
  try {
    const data = await apiFetch<{ user: HeaderUser }>(ROUTES.API_USER_ME);
    return data.user ?? null;
  } catch {
    return null;
  }
};
