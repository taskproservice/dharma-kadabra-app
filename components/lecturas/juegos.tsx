"use client";

import { useState } from "react";

/**
 * Juegos de las landings de lectura · portados de
 * `docs/fase-2/componentes/Lectura.jsx` y realineados al tema claro de la
 * Fase 3 (piedra beige, libro marfil y texto café, como `dk.css`).
 *
 * Son una invitación a reflexionar, no una lectura: no calculan destinos ni
 * guardan nada. El texto de la intención vive solo en memoria y nunca sale del
 * navegador (`LEEME.md` §6: nada de datos personales sin permiso).
 */

const RUNAS: ReadonlyArray<readonly [string, string, string]> = [
  ["ᚠ", "Fehu", "abundancia"],
  ["ᚢ", "Uruz", "fuerza"],
  ["ᚦ", "Thurisaz", "protección"],
  ["ᚨ", "Ansuz", "mensaje"],
  ["ᚱ", "Raidho", "camino"],
  ["ᚲ", "Kenaz", "claridad"],
  ["ᚷ", "Gebo", "intercambio"],
  ["ᚹ", "Wunjo", "alegría"],
  ["ᚺ", "Hagalaz", "cambio"],
  ["ᚾ", "Nauthiz", "necesidad"],
  ["ᛁ", "Isa", "pausa"],
  ["ᛃ", "Jera", "cosecha"],
  ["ᛇ", "Eihwaz", "resistencia"],
  ["ᛈ", "Perthro", "misterio"],
  ["ᛉ", "Algiz", "resguardo"],
  ["ᛊ", "Sowilo", "luz"],
  ["ᛏ", "Tiwaz", "justicia"],
  ["ᛒ", "Berkano", "nacimiento"],
  ["ᛖ", "Ehwaz", "movimiento"],
  ["ᛗ", "Mannaz", "humanidad"],
  ["ᛚ", "Laguz", "intuición"],
  ["ᛜ", "Ingwaz", "gestación"],
  ["ᛞ", "Dagaz", "amanecer"],
  ["ᛟ", "Othala", "herencia"],
];

/** Piedra con una runa al azar. Cada tirada cambia y reinicia la animación. */
export function TirarRuna() {
  const [runa, setRuna] = useState<(typeof RUNAS)[number] | null>(null);
  const [tirada, setTirada] = useState(0);

  return (
    <div className="mx-auto flex max-w-[520px] flex-col items-center text-center">
      <button
        key={tirada}
        type="button"
        onClick={() => {
          setRuna(RUNAS[Math.floor(Math.random() * RUNAS.length)]);
          setTirada((n) => n + 1);
        }}
        aria-label="Sacar una runa"
        className="grid h-[150px] w-[132px] place-items-center rounded-[46%_54%_44%_56%/52%_48%_52%_48%] bg-[radial-gradient(circle_at_35%_28%,#f3eadb,#c9b394_55%,#8d7458)] font-serif text-[64px] leading-none text-[#4a3018] shadow-[0_28px_38px_-22px_rgba(60,40,20,.55),inset_-8px_-12px_26px_rgba(70,45,20,.35)] transition hover:-translate-y-1.5 hover:rotate-[-3deg] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dk-oro motion-reduce:animate-none [animation:dk-sale_.7s_ease]"
      >
        {runa ? runa[0] : "?"}
      </button>

      <div aria-live="polite" className="mt-6 min-h-[84px]">
        {runa ? (
          <>
            <h3 className="font-serif text-[26px] text-dk-cafe">{runa[1]}</h3>
            <p className="mt-1 text-sm text-dk-humo">Palabra para hoy: {runa[2]}.</p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-dk-humo">
            Respira, piensa en tu pregunta y toca la piedra.
          </p>
        )}
      </div>

      <small className="mt-2 max-w-[38ch] text-[11px] leading-relaxed text-dk-humo">
        Es una invitación a reflexionar, no sustituye una sesión.
      </small>
    </div>
  );
}

/** Libro que se abre con la pregunta escrita. No se guarda ni se envía. */
export function PrepararIntencion() {
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center text-center">
      <div
        className={
          "grid h-[300px] w-[240px] place-items-center rounded-[8px_22px_22px_8px] border-0 px-6 py-8 transition-all duration-700 " +
          (abierto
            ? "bg-[linear-gradient(135deg,#fffdf8,#e9d6b0)] shadow-[inset_0_0_0_8px_#fffaf0,inset_0_0_0_9px_#c59b5f,0_0_70px_rgba(197,155,95,.7)] [transform:perspective(900px)_rotateY(-12deg)_scale(1.05)]"
            : "bg-[linear-gradient(135deg,#fffdf8,#e9d6b0)] shadow-[inset_0_0_0_8px_#fffaf0,inset_0_0_0_9px_#c59b5f,0_30px_50px_-26px_rgba(110,80,40,.6)]")
        }
      >
        {abierto ? (
          <p className="font-serif text-[19px] italic leading-snug text-dk-oro-tinta [overflow-wrap:anywhere]">
            {texto.trim() || "Lo que busco comprender"}
          </p>
        ) : (
          <span aria-hidden="true" className="font-serif text-[38px] text-dk-oro">
            ✧
          </span>
        )}
      </div>

      <label className="mt-7 block w-full text-left">
        <span className="text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
          Escribe la pregunta que llevarías a tu sesión
        </span>
        <input
          value={texto}
          maxLength={90}
          onChange={(e) => {
            setTexto(e.target.value);
            setAbierto(false);
          }}
          className="mt-2 w-full rounded-full border border-dk-linea bg-dk-crema px-5 py-3 text-[15px] text-dk-cafe outline-none placeholder:text-dk-humo/60 focus:border-dk-oro"
          placeholder="¿Qué necesito comprender?"
        />
      </label>

      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="mt-4 inline-flex min-h-[46px] items-center rounded-full bg-dk-oro px-7 text-[11px] font-semibold uppercase tracking-[.22em] text-dk-cafe transition hover:brightness-105"
      >
        Abrir el registro
      </button>

      <small className="mt-3 text-[11px] text-dk-humo">Tu pregunta no se guarda ni se envía.</small>
    </div>
  );
}
