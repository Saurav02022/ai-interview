import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import PageHeader from "@/components/reusables";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getAvailability,
  getInterviewerAppointments,
  getInterviewerStats,
  getWithdrawalHistory,
} from "@/actions/dashboard";
import AvailabilitySection from "@/components/dashboard/AvailabilitySection";
import AppointmentsSection from "@/components/dashboard/AppointmentsSection";
import EarningsSection from "@/components/dashboard/EarningsSection";
import { ClipboardList, Clock, Wallet } from "lucide-react";
import { getCurrentUser } from "@/actions/user";

export default async function InterviewerDashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/");

  const dbUser = await getCurrentUser();
  if (!dbUser) redirect("/");

  const [availability, appointments, stats, withdrawalHistory] =
    await Promise.all([
      getAvailability(),
      getInterviewerAppointments(),
      getInterviewerStats(),

      // Assignment
      getWithdrawalHistory(),
    ]);

  return (
    <main className="min-h-screen bg-canvas">
      {/* Page header */}
      <PageHeader
        label="Interviewer dashboard"
        gray="Welcome back,"
        gold={dbUser.name?.split(" ")[0] ?? "Interviewer"}
        description={
          dbUser.title && dbUser.company
            ? `${dbUser.title} · ${dbUser.company}`
            : undefined
        }
        right={
          <div>
            <p className="text-caption text-ink-tertiary">Credit balance</p>
            <p className="text-display-md text-brand text-right leading-none">
              {stats?.creditBalance ?? 0}
            </p>
          </div>
        }
      />

      {/* Tabbed content */}
      <div className="max-w-6xl mx-auto px-8 py-10">
        <Tabs defaultValue="earnings" className="w-full">
          <TabsList className="bg-surface-1 border border-hairline mb-8 w-full">
            <TabsTrigger value="earnings" className="flex items-center gap-2 p-5 text-body-sm text-ink-subtle data-[state=active]:text-ink data-[state=active]:bg-surface-2">
              <Wallet size={16} className="text-brand" /> Earnings
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex items-center gap-2 p-5 text-body-sm text-ink-subtle data-[state=active]:text-ink data-[state=active]:bg-surface-2">
              <ClipboardList size={18} className="text-brand" /> Appointments
            </TabsTrigger>
            <TabsTrigger value="availability" className="flex items-center gap-2 p-5 text-body-sm text-ink-subtle data-[state=active]:text-ink data-[state=active]:bg-surface-2">
              <Clock size={18} className="text-brand" /> Availability
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appointments" className="">
            <AppointmentsSection appointments={appointments} />
          </TabsContent>

          <TabsContent value="availability" className="">
            <AvailabilitySection initial={availability} />
          </TabsContent>

          <TabsContent value="earnings" className="">
            <EarningsSection stats={stats} history={withdrawalHistory} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
