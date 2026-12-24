import { akashicContent } from "@/data/akashic-content";
import { Reveal } from "./akashic-motion";
import { Ceja } from "./akashic-shared";

const { benefits } = akashicContent;

export function AkashicBenefits() {
  return (
    <section id="beneficios" className="ak-sec ak-arena">
      <div className="ak-cont">
        <div className="ak-encab">
          <Reveal>
            <Ceja centrada>{benefits.eyebrow}</Ceja>
          </Reveal>
          <Reveal retardo={80}>
            <h2 className="ak-serif ak-h2">
              {benefits.titleLead} <em>{benefits.titleAccent}</em> {benefits.titleTail}
            </h2>
          </Reveal>
        </div>
        <ul className="ak-tres">
          {benefits.items.map((item, i) => (
            <Reveal as="li" key={item.number} retardo={i * 130} className="ak-carta">
              <span className="ak-serif ak-carta-n" aria-hidden="true">
                {item.number}
              </span>
              <h3 className="ak-serif">{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          ))}
        </ul>
        <p className="ak-aviso">{benefits.disclaimer}</p>
      </div>
    </section>
  );
}
