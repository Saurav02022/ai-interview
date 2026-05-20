import type { AvailabilityStatus } from "./enums/booking";

export interface Availability {
  id: string;
  interviewerId: string;
  startTime: string;
  endTime: string;
  status: AvailabilityStatus;
}
