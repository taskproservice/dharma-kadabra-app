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
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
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
      className={`${className} rv${seen ? " in" : ""}`}
      style={style}
    >
      {children}
    </div>
  );
}

const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
export function RuneRing({ count, radius }: { count: number; radius: string }) {
  return (
    <div className="rot" aria-hidden="true">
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
  return (
    <i
      className="orb"
      aria-hidden="true"
      style={{ "--d": diameter, "--c": color, ...style } as Vars}
    />
  );
}
