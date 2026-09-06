"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import { useRef, useState } from "react";

type Props = {
  onConfirm: () => void;
  label?: string;
  confirmedLabel?: string;
};

export function SlideToConfirm({
  onConfirm,
  label = "Desliza para confirmar",
  confirmedLabel = "¡Enviado!",
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [confirmed, setConfirmed] = useState(false);
  const [maxX, setMaxX] = useState(0);
  const bgOpacity = useTransform(x, [0, Math.max(maxX, 1)], [0, 1]);

  function onDragEnd() {
    const cur = x.get();
    // Two guards: minimum absolute distance (40px) prevents taps and stray
    // pointer events from firing before the track has been measured or
    // when maxX is momentarily 0; ratio check confirms deliberate drag.
    if (cur >= 40 && maxX > 0 && cur > maxX * 0.8) {
      setConfirmed(true);
      if (navigator.vibrate) navigator.vibrate(15);
      onConfirm();
    } else {
      x.set(0);
    }
  }

  return (
    <div
      ref={(el) => {
        trackRef.current = el;
        if (el) setMaxX(el.clientWidth - 64);
      }}
      className="relative h-16 rounded-full bg-primary/10 overflow-hidden"
    >
      <motion.div
        aria-hidden
        style={{ opacity: bgOpacity }}
        className="absolute inset-0 bg-accent"
      />
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-primary select-none pointer-events-none">
        {confirmed ? confirmedLabel : label}
      </span>
      <motion.div
        drag={confirmed ? false : "x"}
        dragConstraints={{ left: 0, right: maxX }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={onDragEnd}
        className="absolute top-1 left-1 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl cursor-grab active:cursor-grabbing"
      >
        →
      </motion.div>
    </div>
  );
}
