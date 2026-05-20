"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const INTERVIEWER_ONLY = ["/appointments"];
const INTERVIEWEE_ONLY = ["/dashboard"];

import { UserRole } from "@/types";

interface RoleRedirectProps {
  role: UserRole;
}

export default function RoleRedirect({ role }: RoleRedirectProps) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (role === UserRole.UNASSIGNED && pathname !== "/onboarding")
      router.replace("/onboarding");
    if (role === UserRole.INTERVIEWER && pathname.startsWith("/onboarding"))
      router.replace("/dashboard");
    if (role === UserRole.INTERVIEWEE && pathname.startsWith("/onboarding"))
      router.replace("/explore");
    if (
      role === UserRole.INTERVIEWER &&
      INTERVIEWER_ONLY.some((p) => pathname.startsWith(p))
    )
      router.replace("/dashboard");
    if (
      role === UserRole.INTERVIEWEE &&
      INTERVIEWEE_ONLY.some((p) => pathname.startsWith(p))
    )
      router.replace("/appointments");
  }, [role, pathname, router]);

  return null;
}
