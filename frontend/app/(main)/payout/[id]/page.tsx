import { apiFetch } from "@/lib/api";
import { notFound } from "next/navigation";
import PayoutReviewClient from "@/components/payout/PayoutReviewClient";
import { SectionLabel } from "@/components/reusables";
import type { PayoutReviewData } from "@/types";

interface ApiPayoutResponse {
  id: string;
  credits: number;
  netAmount: number;
  platformFee: number;
  paymentMethod: string;
  paymentDetail: string;
  status: string;
  interviewer: { name: string | null; email: string };
}

export default async function PayoutReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let payout: ApiPayoutResponse | null = null;

  try {
    const data = await apiFetch<{ payout: ApiPayoutResponse }>(`/api/payouts/${id}`);
    payout = data.payout;
  } catch {
    payout = null;
  }

  if (!payout) notFound();

  const payoutData: PayoutReviewData = {
    id: payout.id,
    credits: payout.credits,
    netAmount: payout.netAmount,
    platformFee: payout.platformFee,
    paymentMethod: payout.paymentMethod,
    paymentDetail: payout.paymentDetail,
    status: payout.status as PayoutReviewData["status"],
    interviewerName: payout.interviewer.name,
    interviewerEmail: payout.interviewer.email,
  };

  return (
    <main className="min-h-screen bg-canvas text-ink antialiased px-6 flex items-center justify-center">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="text-center">
          <SectionLabel>Admin</SectionLabel>
          <h1 className="text-display-md text-ink mt-1">
            Review <span className="text-brand">Withdrawal</span>
          </h1>
        </div>

        <PayoutReviewClient payout={payoutData} />
      </div>
    </main>
  );
}
