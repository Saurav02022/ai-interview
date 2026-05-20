import type { FeedbackRating } from "./enums/interview";

export interface Feedback {
  id: string;
  bookingId: string;
  summary: string;
  technical: string;
  communication: string;
  problemSolving: string;
  recommendation: string;
  strengths: string[];
  improvements: string[];
  overallRating: FeedbackRating;
  sessionRating: number | null;
  sessionComment: string | null;
  createdAt: string;
}
