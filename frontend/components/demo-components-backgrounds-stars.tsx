"use client";

import { StarsBackground } from "@/components/animate-ui/components/backgrounds/stars";
import { cn } from "@/lib/utils";

export const StarsBackgroundDemo = () => {
  return (
    <StarsBackground
      pointerEvents={false}
      starColor="#FFF"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 flex items-center justify-center rounded-lg",
        "bg-[radial-gradient(ellipse_at_bottom,#1f1f21_0%,#010102_78%)]"
      )}
    >{null}</StarsBackground>
  );
};
