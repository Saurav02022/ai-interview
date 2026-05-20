import type { PayoutStatus, TransactionType } from "./enums/payout";
import type { User } from "./user";

export interface Payout {
  id: string;
  interviewerId: string;
  credits: number;
  platformFee: number;
  netAmount: number;
  paymentMethod: string;
  paymentDetail: string;
  status: PayoutStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
  processedBy: string | null;
}

export interface PayoutWithInterviewer extends Payout {
  interviewer: Pick<User, "name" | "email">;
}

export interface PayoutReviewData {
  id: string;
  credits: number;
  netAmount: number;
  platformFee: number;
  paymentMethod: string;
  paymentDetail: string;
  status: PayoutStatus;
  interviewerName: string | null;
  interviewerEmail: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  bookingId: string | null;
  createdAt: string;
}

export interface InterviewerStats {
  creditBalance: number;
  creditRate: number;
  totalEarned: number;
  completedSessions: number;
}
