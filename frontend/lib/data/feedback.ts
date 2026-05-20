import { FeedbackRating } from "@/types/enums/interview";
import type { RatingStyle } from "@/types";

export const RATING_STYLES: Record<FeedbackRating, string> = {
  [FeedbackRating.POOR]: "ml-auto border-red-500/20 bg-red-500/10 text-red-400",
  [FeedbackRating.AVERAGE]: "ml-auto border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
  [FeedbackRating.GOOD]: "ml-auto border-blue-500/20 bg-blue-500/10 text-blue-400",
  [FeedbackRating.EXCELLENT]: "ml-auto border-green-500/20 bg-green-500/10 text-green-400",
};

export const RATING_LABEL: Record<FeedbackRating, string> = {
  [FeedbackRating.POOR]: "Poor",
  [FeedbackRating.AVERAGE]: "Average",
  [FeedbackRating.GOOD]: "Good",
  [FeedbackRating.EXCELLENT]: "Excellent",
};

export const RATING_CONFIG: Record<FeedbackRating, RatingStyle> = {
  [FeedbackRating.POOR]: {
    label: "Poor",
    emoji: "📉",
    className: "border-red-500/20 bg-red-500/10 text-red-400",
    bg: "from-red-500/5",
  },
  [FeedbackRating.AVERAGE]: {
    label: "Average",
    emoji: "📊",
    className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    bg: "from-yellow-500/5",
  },
  [FeedbackRating.GOOD]: {
    label: "Good",
    emoji: "👍",
    className: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    bg: "from-blue-500/5",
  },
  [FeedbackRating.EXCELLENT]: {
    label: "Excellent",
    emoji: "🏆",
    className: "border-green-500/20 bg-green-500/10 text-green-400",
    bg: "from-green-500/5",
  },
};
