"use client";

import { useEffect, useRef } from "react";
import { markup } from "./markup";
import { initPaola } from "./experience";

export default function PaolaLanding() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // Reset generated elements on remount (including React Strict Mode).
    root.innerHTML = markup;
    return initPaola(root);
  }, []);
  return <div ref={ref} className="paola-landing" dangerouslySetInnerHTML={{ __html: markup }} />;
}
