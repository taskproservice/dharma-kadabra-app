import Link from "next/link";
import { akashicAgendaHref, akashicContent } from "@/data/akashic-content";
import { Escena } from "./akashic-motion";
import { AkashicQuestion } from "./akashic-question";
import { Ceja, Flecha, Polvo, cssVars } from "./akashic-shared";

const { hero } = akashicContent;

export function AkashicHero() {
  return (
    <Escena className="ak-hero">
      <Polvo n={16} />
      <div className="ak-hero-halo" aria-hidden="true" />
      <svg className="ak-hero-anillos" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" strokeWidth=".7" aria-hidden="true">
        <circle r="190" />
        <circle r="150" strokeDasharray="2 8" />
        <circle r="110" />
      </svg>

      <div className="ak-cont ak-hero-grid">
        <div className="ak-hero-texto">
          <div className="ak-hi" style={cssVars({ "--i": 0 })}>
            <Ceja>{hero.eyebrow}</Ceja>
          </div>
          <h1 className="ak-serif ak-hi" style={cssVars({ "--i": 1 })}>
            {hero.titleLead} <span>{hero.titleAccent}</span>
          </h1>
          <p className="ak-serif ak-sub ak-hi" style={cssVars({ "--i": 2 })}>
            {hero.subtitle}
          </p>
          <p className="ak-lead ak-hi" style={cssVars({ "--i": 3 })}>
            {hero.text}
          </p>
          <div className="ak-hi" style={cssVars({ "--i": 4 })}>
            <p className="ak-precio">
              <b className="ak-serif">{hero.price}</b>
              <span>· {hero.duration}</span>
            </p>
            <p className="ak-pago">{hero.paymentNote}</p>
          </div>
          <div className="ak-acc ak-hi" style={cssVars({ "--i": 5 })}>
            <Link className="ak-btn" href={akashicAgendaHref}>
              {hero.primaryCta}
            </Link>
            <a className="ak-btn ak-btn-linea" href="#metodo">
              {hero.secondaryCta} <Flecha />
            </a>
          </div>
        </div>
        <div className="ak-hero-reg ak-hi" style={cssVars({ "--i": 3 })}>
          <AkashicQuestion />
        </div>
      </div>

      <a className="ak-bajar" href="#memoria" aria-label="Seguir bajando">
        <span />
      </a>
    </Escena>
  );
}
