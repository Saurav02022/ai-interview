import type { UserRole } from "./enums/user";
import type { InterviewCategory } from "./enums/interview";
import type { Availability } from "./availability";

export interface User {
  id: string;
  clerkUserId: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface IntervieweeUser extends User {
  role: UserRole.INTERVIEWEE;
  credits: number;
  currentPlan: string;
  creditsLastAllocatedAt: string | null;
}

export interface InterviewerUser extends User {
  role: UserRole.INTERVIEWER;
  bio: string | null;
  title: string | null;
  company: string | null;
  yearsExp: number | null;
  categories: InterviewCategory[];
  creditRate: number;
  creditBalance: number;
  availabilities?: Availability[];
}

export type AnyUser = IntervieweeUser | InterviewerUser | User;

export interface HeaderUser {
  role: UserRole;
  credits?: number;
  creditBalance?: number;
  name?: string | null;
  imageUrl?: string | null;
  title?: string | null;
  company?: string | null;
}
