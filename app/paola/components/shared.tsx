"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

export type Vars = CSSProperties & Record<`--${string}`, string | number>;
export type OpenCalendar = (event: React.MouseEvent<HTMLAnchorElement>) => void;

export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function useVisible<T extends Element>(ref: RefObject<T | null>) {
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref]);
  return visible && pageVisible;
}

export function Reveal({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (visible) setSeen(true);
  }, [visible]);
  return (
    <div
      ref={ref}
      data-motion-visible={visible}
      className={`${className} rv${seen ? " in" : ""}`}
      style={style}
    >
      {children}
    </div>
  );
}

const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
export function RuneRing({ count, radius }: { count: number; radius: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} className="rot" aria-hidden="true" data-motion-visible={visible}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            transform: `rotate(${(i * 360) / count}deg) translateY(${radius})`,
          }}
        >
          {RUNES[i % RUNES.length]}
        </span>
      ))}
    </div>
  );
}

export function Orb({
  diameter,
  color,
  ...style
}: { diameter: string; color: string } & CSSProperties) {
  const ref = useRef<HTMLElement>(null);
  const visible = useVisible(ref);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) { el.style.removeProperty("transform"); return; }
    if (!visible) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.parentElement?.getBoundingClientRect();
      if (rect) el.style.transform = `translateY(${(rect.top + rect.height / 2 - innerHeight / 2) * 0.1}px)`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [visible, reduced]);
  return (
    <i
      ref={ref}
      className="orb"
      aria-hidden="true"
      style={{ "--d": diameter, "--c": color, ...style } as Vars}
    />
  );
}
