"use client";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Hero } from "./components/hero";
import { Quien } from "./components/quien";
import { Mundo } from "./components/mundo";
import { Tienda } from "./components/tienda";
import { Pulsera } from "./components/pulsera";
import { Limpieza } from "./components/limpieza";
import { Cierre } from "./components/cierre";
import { ModalCalendario } from "./components/modal-calendario";

export default function PaolaLanding() {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const closeCalendar = useCallback(() => setCalendarOpen(false), []);
  const openCalendar = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    setCalendarOpen(true);
  };
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#cal") setCalendarOpen(true);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <div className="paola-landing">
      <Hero openCalendar={openCalendar} />
      <Quien openCalendar={openCalendar} />
      <Mundo openCalendar={openCalendar} />
      <Tienda />
      <Pulsera />
      <Limpieza />
      <Cierre openCalendar={openCalendar} />
      <ModalCalendario open={calendarOpen} onClose={closeCalendar} />
    </div>
  );
}
