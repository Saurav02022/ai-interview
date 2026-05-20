'use client';
import * as React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

import { Slot } from '@/components/animate-ui/primitives/animate/slot';

interface ButtonProps extends HTMLMotionProps<"button"> {
  hoverScale?: number;
  tapScale?: number;
  asChild?: boolean;
}

function Button({
  hoverScale = 1.05,
  tapScale = 0.95,
  asChild = false,
  ...props
}: ButtonProps) {
  if (asChild) {
    const { children, ...rest } = props;
    return (
      <Slot {...rest}>
        {children as React.ReactElement}
      </Slot>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: tapScale }}
      whileHover={{ scale: hoverScale }}
      {...props} />
  );
}

export { Button };
