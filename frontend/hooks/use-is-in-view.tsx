import * as React from 'react';
import { useInView } from 'motion/react';

interface UseIsInViewOptions {
  inView?: boolean;
  inViewOnce?: boolean;
  inViewMargin?: string;
}

function useIsInView(ref: React.Ref<HTMLElement>, options: UseIsInViewOptions = {}) {
  const { inView, inViewOnce = false, inViewMargin = '0px' } = options;
  const localRef = React.useRef<HTMLElement>(null);
  React.useImperativeHandle(ref, () => localRef.current!);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inViewResult = useInView(localRef, { once: inViewOnce, margin: inViewMargin } as any);
  const isInView = !inView || inViewResult;
  return { ref: localRef, isInView };
}

export { useIsInView };
