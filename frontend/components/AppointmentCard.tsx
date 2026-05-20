"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Video, Sparkles } from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";
import { formatDate, formatDuration, formatTime } from "@/lib/helpers";
import { RATING_LABEL, RATING_STYLES, STATUS_STYLES } from "@/lib/data";
import {
  BookingStatus,
  type BookingWithInterviewee,
  type BookingWithInterviewer,
  type Feedback,
} from "@/types";

type AppointmentMode = "interviewer" | "interviewee";

interface AppointmentCardProps {
  booking: BookingWithInterviewer | BookingWithInterviewee;
  mode: AppointmentMode;
  isPast?: boolean;
}

export function AppointmentCard({ booking, mode, isPast = false }: AppointmentCardProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { has } = useAuth();

  const {
    startTime,
    endTime,
    status,
    creditsCharged,
    streamCallId,
    recordingUrl,
    feedback,
  } = booking;

  const person =
    mode === "interviewer"
      ? (booking as BookingWithInterviewee).interviewee
      : (booking as BookingWithInterviewer).interviewer;

  const creditsLabel =
    mode === "interviewer"
      ? `+${creditsCharged} credits earned`
      : `−${creditsCharged} credits`;

  const creditsStyle =
    mode === "interviewer"
      ? "border-green-500/20 bg-green-500/10 text-green-400"
      : "border-amber-400/20 bg-amber-400/5 text-amber-400";

  const isUpcoming = status === BookingStatus.SCHEDULED;

  return (
    <>
      <FeedbackModal
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        feedback={feedback}
        intervieweeName={
          mode === "interviewer" ? ((booking as BookingWithInterviewee).interviewee?.name ?? undefined) : undefined
        }
      />

      <article className="group relative bg-surface-1 border border-hairline transition-all duration-300 hover:-translate-y-0.5 rounded-lg p-7 flex flex-col gap-6 self-start">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar className="w-14 h-14 border border-hairline rounded-lg shrink-0">
              <AvatarImage
                src={person?.imageUrl ?? undefined}
                alt={person?.name ?? undefined}
                className="rounded-lg"
              />
              <AvatarFallback className="rounded-lg bg-surface-2 border border-hairline text-ink text-lg font-medium">
                {person?.name?.[0] ?? "?"}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col gap-1 min-w-0">
              <p className="text-body font-medium text-ink leading-tight truncate">
                {person?.name ?? "—"}
              </p>
              {person?.title && person?.company ? (
                <p className="text-body-sm text-ink-subtle truncate">
                  {person.title}
                  <span className="text-ink-tertiary mx-1.5">·</span>
                  {person.company}
                </p>
              ) : (
                <p className="text-body-sm text-ink-tertiary truncate">
                  {person?.email}
                </p>
              )}
              {mode === "interviewee" && (person as BookingWithInterviewer["interviewer"])?.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {(person as BookingWithInterviewer["interviewer"]).categories.slice(0, 3).map((cat: string) => (
                    <span
                      key={cat}
                      className="text-caption px-2 py-0.5 rounded border border-hairline bg-surface-2 text-ink-muted leading-tight"
                    >
                      {cat.replace("_", " ")}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <Badge variant="outline" className={STATUS_STYLES[status]}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </Badge>
            <Badge variant="outline" className={creditsStyle}>
              {creditsLabel}
            </Badge>
          </div>
        </div>

        <div className="h-px bg-hairline" />

        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-ink-tertiary">
              <Calendar size={12} />
              <span className="text-eyebrow">Date</span>
            </div>
            <p className="text-body-sm text-ink-muted">{formatDate(startTime)}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-ink-tertiary">
              <Clock size={12} />
              <span className="text-eyebrow">Time</span>
            </div>
            <p className="text-body-sm text-ink-muted">
              {formatTime(startTime)}
              <span className="text-ink-tertiary mx-1">–</span>
              {formatTime(endTime)}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-ink-tertiary">
              <Video size={12} />
              <span className="text-eyebrow">Duration</span>
            </div>
            <p className="text-body-sm text-ink-muted">
              {formatDuration(startTime, endTime)}
            </p>
          </div>
        </div>

        {feedback?.summary && (
          <div className="rounded-md border border-hairline bg-surface-2 px-4 py-3 flex flex-col gap-1.5">
            <p className="text-eyebrow text-ink-tertiary">AI Feedback</p>
            <p className="text-body-sm text-ink-subtle leading-relaxed line-clamp-2">
              {feedback.summary}
            </p>
          </div>
        )}

        {(streamCallId || recordingUrl || feedback) && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {!isPast && streamCallId && isUpcoming && (
              <Button variant="gold" size="sm" className="gap-2" asChild>
                <Link href={`/call/${streamCallId}`}>
                  <Video size={13} />
                  Join call
                </Link>
              </Button>
            )}

            {recordingUrl && has?.({ plan: "pro" }) && (
              <Button variant="outline" size="sm" className="gap-2" asChild>
                <a
                  href={recordingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  📹 Recording
                </a>
              </Button>
            )}

            {feedback &&
              (has?.({ plan: "starter" }) || has?.({ plan: "pro" })) && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 border-hairline text-brand hover:bg-surface-2"
                    onClick={() => setFeedbackOpen(true)}
                  >
                    <Sparkles size={12} />
                    Full Feedback
                  </Button>
                  <Badge
                    variant="outline"
                    className={RATING_STYLES[feedback.overallRating]}
                  >
                    ✦ {RATING_LABEL[feedback.overallRating]} performance
                  </Badge>
                </>
              )}
          </div>
        )}
      </article>
    </>
  );
}
