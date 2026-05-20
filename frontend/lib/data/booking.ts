import { BookingStatus } from "@/types/enums/booking";

export const STATUS_STYLES: Record<BookingStatus, string> = {
  [BookingStatus.SCHEDULED]: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  [BookingStatus.COMPLETED]: "border-green-500/20 bg-green-500/10 text-green-400",
  [BookingStatus.CANCELLED]: "border-red-500/20 bg-red-500/10 text-red-400",
};
