"use client";

import { useEffect, useRef } from "react";

type Vec = [number, number, number];

const FACES: { normal: Vec; corners: Vec[] }[] = [
  { normal: [1, 0, 0], corners: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]] },
  { normal: [-1, 0, 0], corners: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { normal: [0, 1, 0], corners: [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]] },
  { normal: [0, -1, 0], corners: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
  { normal: [0, 0, 1], corners: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { normal: [0, 0, -1], corners: [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]] },
];

const BLOCKS: Vec[] = [];
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++)
    for (let z = -1; z <= 1; z++) BLOCKS.push([x, y, z]);

const HALF = 0.47;
const CAMERA = 11;

/** The canvas fills the hero so flying blocks never get cut off; the cube sits here in it. */
function placement(w: number, h: number) {
  return w >= 860
    ? { x: w * 0.72, y: h * 0.4, size: Math.min(w * 0.6, h * 0.76) }
    : { x: w * 0.5, y: h * 0.39, size: Math.min(w * 0.98, h * 0.54) };
}

/** A 3×3×3 block that assembles on load, spins, can be dragged, and bursts on click. */
export function BlockCube() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rx = -0.55;
    let ry = 0.7;
    let vx = 0;
    let vy = 0;
    let open = still ? 0.12 : 2.6;
    let openV = 0;
    let hover = 0;
    let drag: { x: number; y: number; moved: number } | null = null;
    let frame = 0;
    let onScreen = false;
    let last = 0;

    const readTones = () => {
      const css = getComputedStyle(canvas);
      return ["top", "left", "right", "core", "edge"].map((n) => css.getPropertyValue(`--cube-${n}`));
    };
    let tones = readTones();

    const draw = (now: number) => {
      const w = Math.min(canvas.clientWidth, 4000);
      const h = Math.min(canvas.clientHeight, 3000);
      const dpr = Math.min(devicePixelRatio, 1.5);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const [top, left, right, core, edge] = tones;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const spot = placement(w, h);
      ctx.translate(spot.x, spot.y);
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(1.5, spot.size / 260);
      ctx.strokeStyle = edge;

      const scale = spot.size * 0.2;
      const [sx, cx, sy, cy] = [Math.sin(rx), Math.cos(rx), Math.sin(ry), Math.cos(ry)];
      const rotate = ([x, y, z]: Vec): Vec => {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
      };

      const placed = BLOCKS.map((block, i) => {
        const wobble = still ? 0 : Math.sin(now / 900 + i * 1.7) * 0.09;
        const gap = 1 + Math.max(-0.04, open * (0.75 + ((i * 7) % 5) * 0.12) + wobble * Math.min(1, 0.4 + open));
        const centre = block.map((v) => v * gap) as Vec;
        return { block, centre, depth: rotate(centre)[2] };
      }).sort((a, b) => a.depth - b.depth);

      for (const { block, centre } of placed) {
        const isCore = block.every((v) => v === 0);
        for (const face of FACES) {
          const mid = rotate(face.normal.map((v, k) => centre[k] + v * HALF) as Vec);
          const n = rotate(face.normal);
          if (n[0] * -mid[0] + n[1] * -mid[1] + n[2] * (CAMERA - mid[2]) <= 0) continue;
          ctx.beginPath();
          face.corners.forEach((corner, k) => {
            const p = rotate(corner.map((v, j) => centre[j] + v * HALF) as Vec);
            const f = (scale * CAMERA) / (CAMERA - p[2]);
            if (k) ctx.lineTo(p[0] * f, p[1] * f);
            else ctx.moveTo(p[0] * f, p[1] * f);
          });
          ctx.closePath();
          ctx.fillStyle = isCore ? core : n[1] < -0.45 ? top : n[0] < 0 ? left : right;
          ctx.fill();
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(2, (now - (last || now)) / 16.7);
      last = now;
      if (!drag) {
        ry += (0.006 + vy) * dt;
        rx += vx * dt;
        rx += (-0.55 - rx) * 0.02 * dt;
        vx *= 0.94;
        vy *= 0.94;
      }
      openV += (0.1 + hover * 0.42 - open) * 0.045 * dt;
      openV *= Math.pow(0.86, dt);
      open += openV * dt;
      draw(now);
      frame = requestAnimationFrame(tick);
    };

    const onCube = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const spot = placement(box.width, box.height);
      const dx = e.clientX - box.left - spot.x;
      const dy = e.clientY - box.top - spot.y;
      return Math.hypot(dx, dy) < spot.size * 0.44;
    };
    const down = (e: PointerEvent) => {
      if (!onCube(e)) return;
      canvas.style.cursor = "grabbing";
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) {
        const over = e.pointerType === "mouse" && onCube(e);
        hover = over ? 1 : 0;
        canvas.style.cursor = over ? "grab" : "";
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      vy = dx * 0.008;
      vx = -dy * 0.008;
      ry += vy;
      rx = Math.max(-1.4, Math.min(1.4, rx + vx));
      if (still) draw(0);
    };
    const up = () => {
      if (drag && drag.moved < 6 && !still) openV += 0.42;
      drag = null;
    };
    const cancel = () => (drag = null);
    const leave = () => (hover = 0);

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("pointerleave", leave);

    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(frame);
      last = 0;
      if (onScreen) {
        if (still) draw(0);
        else frame = requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    visible.observe(canvas);
    const redraw = () => still && onScreen && draw(0);
    const resized = new ResizeObserver(redraw);
    resized.observe(canvas);
    const themed = new MutationObserver(() => {
      tones = readTones();
      redraw();
    });
    themed.observe(document.documentElement, { attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      resized.disconnect();
      themed.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className="cube" aria-hidden />;
}
