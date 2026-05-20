import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/config/routes";
import { Button } from "./ui/button";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import RoleRedirect from "./RoleRedirect";
import CreditButton from "./CreditButton";
import { CalendarDays, Users } from "lucide-react";
import { UserRole, type HeaderUser } from "@/types";

const Header = async () => {
  let user: HeaderUser | null = null;
  try {
    const data = await apiFetch<{ user: HeaderUser }>(ROUTES.API_USER_ME);
    user = data?.user ?? null;
  } catch {
    user = null;
  }

  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-3 sm:px-10 h-14 border-b border-hairline bg-canvas/80 backdrop-blur-xl">
      <Link href="/">
        <Image
          src="/logo.png"
          alt="Intervue Logo"
          width={100}
          height={100}
          className="h-11 w-auto"
        />
      </Link>

      {user?.role && <RoleRedirect role={user.role} />}

      <div className="flex items-center gap-3">
        <Show when="signed-out">
          <SignInButton mode="modal">
            <Button variant="secondary" className="text-body-sm text-ink-subtle hover:text-ink">Sign in</Button>
          </SignInButton>
          <SignInButton mode="modal">
            <Button variant="default" className="bg-brand hover:bg-brand-hover text-white text-body-sm">Get started →</Button>
          </SignInButton>
        </Show>

        <Show when="signed-in">
          {user?.role === UserRole.INTERVIEWER && (
            <Button variant="ghost" className="text-body-sm text-ink-subtle hover:text-ink" asChild>
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          )}

          {user?.role === UserRole.INTERVIEWEE && (
            <>
              <Button variant="ghost" className="text-body-sm text-ink-subtle hover:text-ink" asChild>
                <Link href="/explore">
                  <Users size={16} />
                  <span className="hidden md:inline">Explore</span>
                </Link>
              </Button>
              <Button variant="secondary" className="text-body-sm border-hairline" asChild>
                <Link href="/appointments">
                  <CalendarDays size={16} />
                  <span className="hidden md:inline">My Appointments</span>
                </Link>
              </Button>
            </>
          )}

          <CreditButton
            role={user?.role === UserRole.INTERVIEWER ? UserRole.INTERVIEWER : UserRole.INTERVIEWEE}
            credits={
              (user?.role === UserRole.INTERVIEWER
                ? user?.creditBalance
                : user?.credits) ?? 0
            }
          />

          <UserButton />
        </Show>
      </div>
    </nav>
  );
};

export default Header;
