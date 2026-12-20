"use client";
import { useEffect, useRef, type PointerEvent } from "react";
import { useReducedMotion, useVisible } from "./shared";
type Vec = [number, number, number];
const ll = (a: number, o: number): Vec => {
  a *= Math.PI / 180;
  o *= Math.PI / 180;
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
};
const home = ll(32.5, -117),
  cities: Vec[] = [
    [19.4, -99.1],
    [40.7, -74],
    [40.4, -3.7],
    [-34.6, -58.4],
    [25.2, 55.3],
    [35.7, 139.7],
    [-33.9, 151.2],
    [4.7, -74.1],
  ].map(([a, o]) => ll(a, o));
const dots: Vec[] = Array.from({ length: 1300 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 1300,
    r = Math.sqrt(1 - y * y),
    a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
function arc(b: Vec, t: number): Vec {
  const dot = Math.min(
      1,
      Math.max(-1, home[0] * b[0] + home[1] * b[1] + home[2] * b[2]),
    ),
    w = Math.acos(dot),
    s = Math.sin(w),
    a = Math.sin((1 - t) * w) / s,
    c = Math.sin(t * w) / s,
    h = 1 + 0.18 * Math.sin(Math.PI * t);
  return [
    (a * home[0] + c * b[0]) * h,
    (a * home[1] + c * b[1]) * h,
    (a * home[2] + c * b[2]) * h,
  ];
}
export function Globo({ service }: { service: number }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    yaw = useRef(2.04),
    drag = useRef<number | null>(null),
    redraw = useRef<() => void>(() => {});
  const visible = useVisible(canvas),
    reduced = useReducedMotion();
  useEffect(() => {
    const cv = canvas.current,
      g = cv?.getContext("2d");
    if (!cv || !g || !visible) return;
    const radius = cv.width / 2,
      ct = Math.cos(0.4),
      st = Math.sin(0.4);
    let time = reduced ? 10 : 0,
      frame = 0;
    const project = (v: Vec): Vec => {
      const x = v[0] * Math.cos(yaw.current) + v[2] * Math.sin(yaw.current),
        z = -v[0] * Math.sin(yaw.current) + v[2] * Math.cos(yaw.current);
      return [
        radius + x * radius * 0.86,
        radius - (v[1] * ct - z * st) * radius * 0.86,
        v[1] * st + z * ct,
      ];
    };
    const draw = () => {
      g.clearRect(0, 0, cv.width, cv.height);
      const bg = g.createRadialGradient(
        radius * 0.8,
        radius * 0.7,
        radius * 0.1,
        radius,
        radius,
        radius * 0.9,
      );
      bg.addColorStop(0, "rgba(120,84,44,.35)");
      bg.addColorStop(1, "rgba(20,12,8,0)");
      g.fillStyle = bg;
      g.beginPath();
      g.arc(radius, radius, radius * 0.86, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(196,154,90,.35)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(radius, radius, radius * 0.86, 0, Math.PI * 2);
      g.stroke();
      dots.forEach((d) => {
        const p = project(d),
          front = p[2] > 0;
        g.fillStyle = `rgba(232,200,146,${front ? 0.18 + 0.6 * p[2] : 0.05})`;
        g.fillRect(p[0], p[1], front ? 3 : 2, front ? 3 : 2);
      });
      g.lineWidth = 3;
      g.shadowColor = "#e8c878";
      g.shadowBlur = 14;
      const count = service === 0 ? 1 : service === 1 ? 3 : 8;
      for (let i = 0; i < count; i++) {
        const progress = Math.min(1, Math.max(0, time * 0.55 - i * 0.1));
        g.strokeStyle = "rgba(255,226,166,.95)";
        g.beginPath();
        let on = false;
        for (let j = 0; j <= 60 * progress; j++) {
          const p = project(arc(cities[i], j / 60));
          if (p[2] < -0.02) {
            on = false;
            continue;
          }
          if (on) g.lineTo(p[0], p[1]);
          else g.moveTo(p[0], p[1]);
          on = true;
        }
        g.stroke();
        if (progress >= 1) {
          const p = project(cities[i]);
          if (p[2] > 0) {
            g.fillStyle = "#ffe2a6";
            g.beginPath();
            g.arc(p[0], p[1], 7 + 3 * Math.sin(time * 3 + i), 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      g.shadowBlur = 0;
      const h = project(home);
      if (h[2] > 0) {
        g.strokeStyle = "rgba(255,226,166,.8)";
        g.lineWidth = 2;
        for (let r = 0; r < 2; r++) {
          g.beginPath();
          g.arc(h[0], h[1], 10 + ((time * 18 + r * 22) % 44), 0, Math.PI * 2);
          g.globalAlpha = 1 - ((time * 18 + r * 22) % 44) / 44;
          g.stroke();
          g.globalAlpha = 1;
        }
        g.fillStyle = "#fff3cf";
        g.beginPath();
        g.arc(h[0], h[1], 9, 0, Math.PI * 2);
        g.fill();
      }
    };
    const loop = () => {
      time += 0.012;
      if (drag.current === null) yaw.current += 0.0016;
      draw();
      frame = requestAnimationFrame(loop);
    };
    redraw.current = draw;
    draw();
    if (!reduced) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      redraw.current = () => {};
    };
  }, [visible, reduced, service]);
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    drag.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current === null) return;
    yaw.current -= (e.clientX - drag.current) * 0.006;
    drag.current = e.clientX;
    if (reduced) redraw.current();
  };
  return (
    <canvas
      ref={canvas}
      width={1040}
      height={1040}
      aria-label="Globo con rutas desde Tijuana hacia el mundo"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    />
  );
}
