import { InterviewCategory } from "@/types/enums/interview";
import type { CategoryOption, YearsOption } from "@/types";

export const CATEGORIES: CategoryOption[] = [
  { value: null, label: "All" },
  { value: InterviewCategory.FRONTEND, label: "Frontend" },
  { value: InterviewCategory.BACKEND, label: "Backend" },
  { value: InterviewCategory.FULLSTACK, label: "Full Stack" },
  { value: InterviewCategory.DSA, label: "DSA" },
  { value: InterviewCategory.SYSTEM_DESIGN, label: "System Design" },
  { value: InterviewCategory.BEHAVIORAL, label: "Behavioral" },
  { value: InterviewCategory.DEVOPS, label: "DevOps" },
  { value: InterviewCategory.MOBILE, label: "Mobile" },
];

export const CATEGORY_LABEL: Record<InterviewCategory, string> = {
  [InterviewCategory.FRONTEND]: "Frontend",
  [InterviewCategory.BACKEND]: "Backend",
  [InterviewCategory.FULLSTACK]: "Full Stack",
  [InterviewCategory.DSA]: "DSA",
  [InterviewCategory.SYSTEM_DESIGN]: "System Design",
  [InterviewCategory.BEHAVIORAL]: "Behavioral",
  [InterviewCategory.DEVOPS]: "DevOps",
  [InterviewCategory.MOBILE]: "Mobile",
};

export const YEARS_OPTIONS: YearsOption[] = [
  { value: 1, label: "1 yr" },
  { value: 2, label: "2 yrs" },
  { value: 3, label: "3 yrs" },
  { value: 5, label: "5 yrs" },
  { value: 7, label: "7 yrs" },
  { value: 10, label: "10+ yrs" },
];
