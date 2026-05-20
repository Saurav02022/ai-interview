"use client";

import { useState } from "react";
import { Coins } from "lucide-react";
import UpgradeModal from "./UpgradeModal";
import { Button } from "./ui/button";

import { UserRole } from "@/types";

interface CreditButtonProps {
  role: UserRole;
  credits: number;
}

export default function CreditButton({ role, credits }: CreditButtonProps) {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    if (role === UserRole.INTERVIEWER) {
      window.location.href = "/dashboard";
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="border-amber-400/20 text-amber-400 cursor-pointer"
        onClick={handleClick}
      >
        <Coins size={14} />
        <span className=" opacity-70">
          {credits} {role === UserRole.INTERVIEWER ? "Earned" : "Credits"}
        </span>
      </Button>

      <UpgradeModal open={open} onOpenChange={setOpen} />
    </>
  );
}
