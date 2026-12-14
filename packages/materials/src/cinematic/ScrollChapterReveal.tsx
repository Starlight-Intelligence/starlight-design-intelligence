'use client';

import * as React from 'react';
import { cn } from 'cn';

export interface ScrollChapterRevealProps extends React.ComponentProps<'section'> {
  delayMs?: number;
}

// Progressively reveals a content chapter as it enters the viewport without adding
// post-hydration flashes for above-the-fold sections or leaving persistent will-change hints.
export function ScrollChapterReveal({
  children,
  className,
  delayMs = 0,
  style,
  ...props
}: ScrollChapterRevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [stage, setStage] = React.useState<'visible' | 'primed' | 'settled'>('visible');

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('settled');
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 1.05) {
      setStage('settled');
      return;
    }

    setStage('primed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStage('settled');
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      data-chapter-revealed={stage === 'primed' ? 'false' : 'true'}
      style={{
        transitionDelay: stage === 'settled' ? `${delayMs}ms` : '0ms',
        ...style,
      }}
      className={cn(
        'transition-[transform,opacity] duration-500 ease-out',
        stage === 'primed' && 'translate-y-4 opacity-0 will-change-[transform,opacity]',
        stage !== 'primed' && 'translate-y-0 opacity-100',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
