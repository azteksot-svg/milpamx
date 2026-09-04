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

export function CountUp({
  to,
  from = 0,
  duration = 1.6,
  format = (n) => Math.round(n).toLocaleString("es-MX"),
  className,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const mv = useMotionValue(from);
  const [display, setDisplay] = useState(format(from));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(format(v)),
    });
    return controls.stop;
  }, [inView, to, duration, mv, format]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
