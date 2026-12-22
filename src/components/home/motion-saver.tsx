"use client";

import { useEffect } from "react";

/**
 * Pauses looping animations nobody can see: anything outside the viewport, and
 * project cards that the next card has already slid over.
 */
export function MotionSaver() {
  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".project"));
    const loops = [document.querySelector<HTMLElement>(".tape"), ...cards].filter(
      (el): el is HTMLElement => el !== null
    );
    const seen = new Set<Element>();
    const risen = new Set<Element>();

    const update = () => {
      for (const el of loops) {
        const next = cards[cards.indexOf(el) + 1];
        const covered = cards.includes(el) && next !== undefined && risen.has(next);
        el.toggleAttribute("data-paused", !seen.has(el) || covered);
      }
    };
    const track = (set: Set<Element>, rootMargin: string) =>
      new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) set.add(e.target);
            else set.delete(e.target);
          }
          update();
        },
        { rootMargin }
      );

    const inView = track(seen, "0px");
    const nearTop = track(risen, "0px 0px -65% 0px");
    loops.forEach((el) => inView.observe(el));
    cards.forEach((el) => nearTop.observe(el));
    return () => {
      inView.disconnect();
      nearTop.disconnect();
    };
  }, []);

  return null;
}
