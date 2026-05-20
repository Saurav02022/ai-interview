'use client';
import * as React from 'react';
import { motion, isMotionComponent } from 'motion/react';
import { cn } from '@/lib/utils';

function mergeRefs(...refs: Array<React.Ref<unknown> | undefined>) {
  return (node: unknown) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === 'function') {
        ref(node);
      } else {
        (ref as React.MutableRefObject<unknown>).current = node;
      }
    });
  };
}

function mergeProps(
  childProps: Record<string, unknown>,
  slotProps: Record<string, unknown>
): Record<string, unknown> {
  const merged = { ...childProps, ...slotProps };

  if (childProps.className || slotProps.className) {
    merged.className = cn(childProps.className as string, slotProps.className as string);
  }

  if (childProps.style || slotProps.style) {
    merged.style = {
      ...(childProps.style as object),
      ...(slotProps.style as object),
    };
  }

  return merged;
}

interface SlotProps {
  children: React.ReactElement;
  ref?: React.Ref<unknown>;
  [key: string]: unknown;
}

function Slot({ children, ref, ...props }: SlotProps) {
  const isAlreadyMotion =
    typeof children.type === 'object' &&
    children.type !== null &&
    isMotionComponent(children.type as Parameters<typeof isMotionComponent>[0]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Base = React.useMemo<React.ElementType>(() =>
    isAlreadyMotion
      ? (children.type as React.ElementType)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      : motion.create(children.type as any), [isAlreadyMotion, children.type]);

  if (!React.isValidElement(children)) return null;

  const { ref: childRef, ...childProps } = children.props as { ref?: React.Ref<unknown>; [key: string]: unknown };

  const mergedProps = mergeProps(childProps, props);

  return (<Base {...mergedProps} ref={mergeRefs(childRef, ref)} />);
}

export { Slot };
