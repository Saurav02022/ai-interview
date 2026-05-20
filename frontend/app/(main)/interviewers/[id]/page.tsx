import { redirect, notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import { getInterviewerProfile } from "@/actions/booking";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GrayTitle, SectionLabel } from "@/components/reusables";
import SlotPicker from "@/components/interviewers/SlotPicker";
import { StarsBackgroundDemo } from "@/components/demo-components-backgrounds-stars";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL, EXPECT_ITEMS } from "@/lib/data";
import { UserRole } from "@/types";

interface InterviewerProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function InterviewerProfilePage({ params }: InterviewerProfilePageProps) {
  const { id } = await params;

  interface DbUserShape { role: UserRole; credits: number; }
  let dbUser: DbUserShape | null = null;
  try {
    const data = await apiFetch<{ user: DbUserShape }>(ROUTES.API_USER_ME);
    dbUser = data?.user ?? null;
  } catch {
    dbUser = null;
  }

  if (!dbUser) redirect("/");
  if (dbUser.role === UserRole.UNASSIGNED) redirect("/onboarding");

  const interviewer = await getInterviewerProfile(id);

  if (!interviewer) notFound();

  return (
    <main className="min-h-screen bg-canvas">
      {/* ── Hero identity banner ── */}
      <section className="relative border-b border-hairline overflow-hidden">
        <StarsBackgroundDemo />

        <div className="relative max-w-6xl mx-auto px-8 pt-20 pb-14 flex flex-col gap-8">
          <Link href="/explore">
            <Button variant="link" className="text-stone-500 cursor-pointer">
              <ArrowLeft size={13} />
              Back to explore
            </Button>
          </Link>

          <div className="flex items-start gap-8">
            <Avatar className="w-24 h-24 border border-hairline shrink-0 rounded-lg">
              <AvatarImage
                src={interviewer.imageUrl ?? undefined}
                alt={interviewer.name ?? undefined}
                className="rounded-lg"
              />
              <AvatarFallback className="rounded-lg bg-surface-2 border border-hairline text-ink text-3xl font-medium">
                {interviewer.name?.[0] ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-3 min-w-0 pt-1">
              <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-tight">
                <GrayTitle>{interviewer.name}</GrayTitle>
              </h1>

              {interviewer.title && interviewer.company && (
                <p className="text-body text-ink-subtle">
                  {interviewer.title}
                  <span className="text-ink-tertiary mx-2">·</span>
                  {interviewer.company}
                </p>
              )}

              <div className="flex items-center gap-2 flex-wrap mt-1">
                {interviewer.yearsExp && (
                  <Badge variant="outline" className="border-hairline text-ink-muted text-body-sm px-3 py-1">
                    {interviewer.yearsExp}+ yrs experience
                  </Badge>
                )}
                <Badge variant="outline" className="border-hairline bg-surface-2 text-brand text-body-sm px-3 py-1">
                  {interviewer.creditRate ?? 10} credits / session
                </Badge>
                {interviewer.availabilities?.[0] && (
                  <Badge variant="outline" className="border-hairline bg-surface-2 text-success text-body-sm px-3 py-1">
                    Available
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body ── */}
      <div className="max-w-6xl mx-auto px-8 py-12 grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
        {/* ── LEFT ── */}
        <div className="lg:col-span-3 flex flex-col gap-6 order-2 lg:-order-1">
          {interviewer.bio && (
            <div className="bg-surface-1 border border-hairline rounded-lg p-8 flex flex-col gap-5">
              <SectionLabel>About</SectionLabel>
              <p className="text-body text-ink-muted leading-relaxed">{interviewer.bio}</p>
            </div>
          )}

          {interviewer.categories?.length > 0 && (
            <div className="bg-surface-1 border border-hairline rounded-lg p-8 flex flex-col gap-5">
              <div>
                <SectionLabel>Specialties</SectionLabel>
                <p className="text-body-sm text-ink-subtle mt-1">Interview categories this expert covers.</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {interviewer.categories.map((cat) => (
                  <span key={cat} className="text-body-sm px-4 py-2 rounded-md border border-hairline bg-surface-2 text-ink-muted">
                    {CATEGORY_LABEL[cat] ?? cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="bg-surface-1 border border-hairline rounded-lg p-8 flex flex-col gap-6">
            <div>
              <SectionLabel>What to expect</SectionLabel>
              <p className="text-body-sm text-ink-subtle mt-1">Every session includes the following.</p>
            </div>
            <ul className="flex flex-col gap-5">
              {EXPECT_ITEMS.map((item) => (
                <li key={item.title} className="flex items-start gap-4">
                  <span className="mt-0.5 w-10 h-10 shrink-0 rounded-md bg-surface-2 border border-hairline flex items-center justify-center text-lg">
                    {item.icon}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-body-sm font-medium text-ink">{item.title}</p>
                    <p className="text-caption text-ink-subtle leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── RIGHT — sticky slot picker ── */}
        <div className="lg:col-span-2 lg:sticky top-24">
          <SlotPicker
            interviewer={interviewer}
            interviewerCredits={interviewer.creditRate ?? 10}
            userCredits={dbUser.credits}
          />
        </div>
      </div>
    </main>
  );
}
