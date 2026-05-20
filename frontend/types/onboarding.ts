import type { UserRole } from "./enums/user";
import type { InterviewCategory } from "./enums/interview";

export interface OnboardingInterviewerForm {
  title: string;
  company: string;
  yearsExp: string;
  bio: string;
  categories: InterviewCategory[];
}

export interface OnboardingPayload {
  role: UserRole;
  title?: string;
  company?: string;
  yearsExp?: number;
  bio?: string;
  categories?: InterviewCategory[];
}
