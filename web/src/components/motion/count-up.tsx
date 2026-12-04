"use client";

import { animate, useInView, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Props = {
  to: number;
  from?: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
};

const defaultFormat = (n: number) => Math.round(n).toLocaleString("es-MX");

export function CountUp({
  to,
  from = 0,
  duration = 1.6,
  format = defaultFormat,
  className,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const mv = useMotionValue(from);
  const formatRef = useRef(format);
  formatRef.current = format;

  const [display, setDisplay] = useState(() => formatRef.current(from));

  useEffect(() => {
    if (!inView) return;

    mv.set(from);
    const controls = animate(mv, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(formatRef.current(v)),
    });

    return () => controls.stop();
  }, [inView, from, to, duration, mv]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}