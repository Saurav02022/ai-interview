import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getIntervieweeAppointments } from "@/actions/appointments";
import { AppointmentCard } from "@/components/AppointmentCard";
import PageHeader from "@/components/reusables";
import { BookingStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

export default async function MyAppointmentsPage() {
  const user = await currentUser();
  if (!user) redirect("/");

  const appointments = await getIntervieweeAppointments();
  const now = new Date();
  const scheduled = appointments.filter(
    (a) => a.status === BookingStatus.SCHEDULED && new Date(a.startTime) > now
  );
  const past = appointments.filter(
    (a) => a.status !== BookingStatus.SCHEDULED || new Date(a.endTime) <= now
  );

  return (
    <main className="min-h-screen bg-canvas">
      {/* ── Page header ── */}
      <PageHeader
        label="My appointments"
        gray="Your interview"
        gold="sessions"
        description="All your upcoming and past mock interviews in one place."
      />

      <div className="max-w-6xl mx-auto px-8 lg:px-0 py-8 flex flex-col gap-14">
        {/* ── Empty state ── */}
        {appointments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-28 gap-5 text-center">
            <span className="w-16 h-16 rounded-md bg-surface-1 border border-hairline flex items-center justify-center">
              <CalendarDays size={28} className="text-brand" />
            </span>
            <div>
              <p className="text-body text-ink-subtle">No sessions booked yet.</p>
              <p className="text-body-sm text-ink-tertiary mt-1">
                Browse expert interviewers and book your first session.
              </p>
            </div>
            <Button className="bg-brand hover:bg-brand-hover text-white rounded-md px-4 py-2 text-button" asChild>
              <Link href="/explore">Browse interviewers →</Link>
            </Button>
          </div>
        )}

        {/* ── Upcoming ── */}
        {scheduled.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <p className="text-eyebrow text-ink-tertiary">Upcoming ({scheduled.length})</p>
              <div className="flex-1 h-px bg-hairline" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {scheduled.map((b) => (
                <AppointmentCard key={b.id} booking={b} mode="interviewee" />
              ))}
            </div>
          </div>
        )}

        {/* ── Past ── */}
        {past.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <p className="text-eyebrow text-ink-tertiary">Past ({past.length})</p>
              <div className="flex-1 h-px bg-hairline" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {past.map((b) => (
                <AppointmentCard
                  key={b.id}
                  booking={b}
                  mode="interviewee"
                  isPast={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
