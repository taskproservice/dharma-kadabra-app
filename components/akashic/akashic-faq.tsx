"use client";

import Link from "next/link";
import { useState } from "react";
import { akashicContent } from "@/data/akashic-content";
import { Reveal } from "./akashic-motion";
import { Ceja } from "./akashic-shared";

const { faq } = akashicContent;

export function AkashicFAQ() {
  const [abierta, setAbierta] = useState<number | null>(0);

  return (
    <section id="faq" className="ak-sec ak-arena">
      <div className="ak-cont ak-dos">
        <div className="ak-fijo">
          <Reveal>
            <Ceja>{faq.eyebrow}</Ceja>
          </Reveal>
          <Reveal retardo={80}>
            <h2 className="ak-serif ak-h2">
              {faq.titleLead} <em>{faq.titleAccent}</em>
            </h2>
          </Reveal>
        </div>
        <ul className="ak-faq">
          {faq.items.map((item, i) => {
            const visible = abierta === i;
            return (
              <Reveal as="li" key={item.question} retardo={i * 70} className={`ak-fq ${visible ? "ak-fq-on" : ""}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={visible}
                    aria-controls={`ak-faq-${i}`}
                    onClick={() => setAbierta(visible ? null : i)}
                  >
                    <span className="ak-serif">{item.question}</span>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </h3>
                <div id={`ak-faq-${i}`} className="ak-fq-cuerpo" inert={!visible}>
                  <div>
                    <p>
                      {item.answer}
                      {item.link ? (
                        <>
                          {" "}
                          <Link href={item.link.href}>{item.link.label}</Link>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
