import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

const StaggerContext = createContext<{ visible: boolean; staggerDelay: number } | null>(null);

function useInViewOnce(ref: React.RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight + 200 && rect.bottom > -120;
    };

    if (checkRect()) {
      setVisible(true);
      return;
    }

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setVisible(true);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal();
        }
      },
      { rootMargin: '240px 0px 240px 0px', threshold: 0 },
    );
    observer.observe(el);

    const onScroll = () => {
      if (checkRect()) reveal();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Safety check after initial layout/font settle so no near-viewport element stays hidden.
    const settleTimer = window.setTimeout(() => {
      if (checkRect()) reveal();
    }, 350);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settleTimer);
    };
  }, [ref, visible]);

  return visible;
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  hoverEffect?: boolean;
  key?: React.Key;
}

export function Reveal({ children, className = '', style = {}, delay = 0, hoverEffect = true }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useInViewOnce(ref);
  const clampedDelay = Math.min(delay, 0.08);
  const isCard =
    hoverEffect &&
    (className.includes('glass') || className.includes('card') || className.includes('soon-card'));

  return (
    <div
      ref={ref}
      className={`${className}${isCard ? ' transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.015]' : ''}`}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 8px, 0)',
        transition: `opacity 200ms cubic-bezier(0.16, 1, 0.3, 1) ${clampedDelay}s, transform 200ms cubic-bezier(0.16, 1, 0.3, 1) ${clampedDelay}s`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  staggerDelay?: number;
}

export function StaggerGrid({ children, className = '', style = {}, staggerDelay = 0.05 }: StaggerGridProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useInViewOnce(ref);
  const clampedStagger = Math.min(staggerDelay, 0.05);

  return (
    <StaggerContext.Provider value={{ visible, staggerDelay: clampedStagger }}>
      <div ref={ref} className={className} style={style}>
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement<{ _staggerIndex?: number }>(child)) return child;
          return React.cloneElement(child, { _staggerIndex: index });
        })}
      </div>
    </StaggerContext.Provider>
  );
}

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hoverEffect?: boolean;
  key?: React.Key;
  _staggerIndex?: number;
}

export function StaggerItem({
  children,
  className = '',
  style = {},
  hoverEffect = true,
  _staggerIndex = 0,
}: StaggerItemProps) {
  const ctx = useContext(StaggerContext);
  const visible = ctx ? ctx.visible : true;
  const delay = ctx ? Math.min(_staggerIndex * ctx.staggerDelay, 0.14) : 0;
  const isCard =
    hoverEffect &&
    (className.includes('glass') ||
      className.includes('card') ||
      className.includes('card-small') ||
      className.includes('card-large') ||
      className.includes('card-side'));

  return (
    <div
      className={`${className}${isCard ? ' transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.015]' : ''}`}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 8px, 0)',
        transition: `opacity 200ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 200ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

