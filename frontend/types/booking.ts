import type { BookingStatus } from "./enums/booking";
import type { InterviewCategory } from "./enums/interview";
import type { User, InterviewerUser } from "./user";
import type { Feedback } from "./feedback";

export interface Booking {
  id: string;
  intervieweeId: string;
  interviewerId: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  creditsCharged: number;
  streamCallId: string | null;
  recordingUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithInterviewer extends Booking {
  interviewer: Pick<InterviewerUser, "name" | "imageUrl" | "email" | "title" | "company" | "categories">;
  feedback: Feedback | null;
}

export interface BookingWithInterviewee extends Booking {
  interviewee: Pick<User, "name" | "imageUrl" | "email"> & { title?: string | null; company?: string | null };
  feedback: Feedback | null;
}

export interface CallParticipant {
  id: string;
  name: string;
  imageUrl: string;
}

export interface CallBooking {
  id: string;
  interviewer: Pick<InterviewerUser, "id" | "clerkUserId" | "name" | "imageUrl" | "categories">;
  interviewee: Pick<User, "id" | "clerkUserId" | "name" | "imageUrl">;
  categories: InterviewCategory[];
  startTime: string;
  endTime: string;
}

export interface CallData {
  token: string;
  isInterviewer: boolean;
  currentUser: CallParticipant;
  booking: CallBooking;
}
