"use client";

import { useEffect, useRef } from "react";

const BASE = 100;
const MIN = 50;
const MAX = 150;

/**
 * One line of text whose letters widen near the pointer (or under a slow
 * travelling wave when there is none) while the others narrow, so the line
 * keeps roughly the same length. Changing widths costs a layout, so it holds
 * still while the page is scrolling. Relies on the `wdth` axis of the display font.
 */
export function StretchText({
  text,
  phase = 0,
  className,
}: {
  text: string;
  phase?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = Array.from(root.children) as HTMLElement[];
    const widths = letters.map(() => BASE);
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let scrolledAt = -Infinity;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - scrolledAt < 180) return;
      const box = root.getBoundingClientRect();
      const near =
        pointer &&
        pointer.y > box.top - box.height &&
        pointer.y < box.bottom + box.height;
      const focus = near
        ? ((pointer!.x - box.left) / box.width) * letters.length
        : (Math.sin(now / 2600 + phase) * 0.5 + 0.5) * letters.length;
      const pull = near ? 3 : 0.9;
      const spread = Math.max(1, letters.length / 7);

      const raw = letters.map(
        (_, i) => 1 + pull * Math.exp(-(((i + 0.5 - focus) / spread) ** 2))
      );
      const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
      letters.forEach((letter, i) => {
        const target = Math.min(MAX, Math.max(MIN, (raw[i] / mean) * BASE));
        widths[i] += (target - widths[i]) * 0.12;
        letter.style.fontStretch = `${widths[i].toFixed(1)}%`;
      });
    };

    const onMove = (e: PointerEvent) => {
      pointer = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null;
    };
    const onScroll = () => (scrolledAt = performance.now());
    const onLeave = () => (pointer = null);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });

    visible.observe(root);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [phase]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden className="stretch">
        {Array.from(text).map((char, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}
