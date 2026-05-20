import { UserRole } from "@/types/enums/user";
import type { OnboardingRoleOption } from "@/types";

export const ONBOARDING_ROLES: OnboardingRoleOption[] = [
  {
    value: UserRole.INTERVIEWEE,
    icon: "🎯",
    title: "I want to practice",
    desc: "Browse expert interviewers, book sessions, and get AI-powered feedback to land your dream role.",
  },
  {
    value: UserRole.INTERVIEWER,
    icon: "🧑‍💼",
    title: "I want to interview",
    desc: "Share your expertise, earn credits, and help engineers level up.",
  },
];
