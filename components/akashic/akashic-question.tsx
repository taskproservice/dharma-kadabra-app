"use client";

import { useState } from "react";
import { akashicContent } from "@/data/akashic-content";

const { question } = akashicContent;

/** Libro que se abre con la pregunta. Vive solo en memoria: no se guarda ni se envía. */
export function AkashicQuestion() {
  const [pregunta, setPregunta] = useState("");
  const [abierto, setAbierto] = useState(false);
  const texto = pregunta.trim() || question.placeholder;

  return (
    <form
      className="ak-registro"
      onSubmit={(event) => {
        event.preventDefault();
        setAbierto(!abierto);
      }}
    >
      <h2 className="ak-serif ak-reg-t">{question.title}</h2>

      <div className={`ak-libro ${abierto ? "ak-libro-on" : ""}`} aria-hidden="true">
        <div className="ak-libro-lomo" />
        <div className="ak-libro-hoja">
          <span className="ak-libro-ceja">{question.pageLabel}</span>
          <p className="ak-serif">“{texto}”</p>
          <small>{question.pageNote}</small>
        </div>
        <div className="ak-libro-tapa">
          <svg viewBox="0 0 32 32" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M16 2l3.2 10.8L30 16l-10.8 3.2L16 30l-3.2-10.8L2 16l10.8-3.2z" />
          </svg>
          <i />
        </div>
      </div>
      <p className="sr-only" role="status">
        {abierto ? `${question.pageLabel}: ${texto} ${question.pageNote}` : ""}
      </p>

      <label className="ak-reg-et" htmlFor="ak-pregunta">
        {question.label}
      </label>
      <input
        id="ak-pregunta"
        className="ak-reg-in"
        value={pregunta}
        maxLength={140}
        autoComplete="off"
        placeholder={question.placeholder}
        aria-describedby="ak-pregunta-nota"
        onChange={(event) => {
          setPregunta(event.target.value);
          setAbierto(false);
        }}
      />
      <button type="submit" className="ak-btn ak-btn-reg">
        {abierto ? question.close : question.open}
      </button>
      <p id="ak-pregunta-nota" className="ak-reg-nota">
        {question.privacy}
      </p>
    </form>
  );
}
