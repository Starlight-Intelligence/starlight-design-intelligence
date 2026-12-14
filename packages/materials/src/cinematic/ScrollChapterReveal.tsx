'use client';

import * as React from 'react';
import { cn } from 'cn';

export interface ScrollChapterRevealProps extends React.ComponentProps<'section'> {
  delayMs?: number;
}

// Progressively reveals a content chapter as it enters the viewport. When
// prefers-reduced-motion is active, content renders immediately with zero displacement.
export function ScrollChapterReveal({
  children,
  className,
  delayMs = 0,
  style,
  ...props
}: ScrollChapterRevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [revealed, setRevealed] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setRevealed(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      setRevealed(true);
      return;
    }

    setRevealed(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      data-chapter-revealed={revealed ? 'true' : 'false'}
      style={{
        transitionDelay: revealed ? `${delayMs}ms` : '0ms',
        ...style,
      }}
      className={cn(
        'transition-all duration-500 ease-out will-change-[transform,opacity]',
        revealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
