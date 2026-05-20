import type React from "react";
import type { UserRole } from "./enums/user";
import type { InterviewCategory } from "./enums/interview";

export interface Logo {
  src: string;
  alt: string;
}

export interface AvatarShape {
  src: string;
}

export interface AITag {
  label: string;
  active: boolean;
}

export interface SlotBadge {
  label: string;
  cls: string;
}

export interface Plan {
  name: string;
  price: string;
  credits: string;
  featured: boolean;
  planId: string | null;
  slug: string;
  features: string[];
}

export interface RoleCard {
  label: string;
  title: React.ReactNode;
  desc: string;
  perks: string[];
}

export interface CategoryOption {
  value: InterviewCategory | null;
  label: string;
}

export interface YearsOption {
  value: number;
  label: string;
}

export interface OnboardingRoleOption {
  value: UserRole.INTERVIEWEE | UserRole.INTERVIEWER;
  icon: string;
  title: string;
  desc: string;
}

export interface ExpectItem {
  icon: string;
  title: string;
  desc: string;
}

export interface RatingStyle {
  label: string;
  emoji: string;
  className: string;
  bg: string;
}
