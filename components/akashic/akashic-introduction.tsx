import { akashicContent } from "@/data/akashic-content";
import { Reveal } from "./akashic-motion";
import { Ceja } from "./akashic-shared";

const { introduction } = akashicContent;

export function AkashicIntroduction() {
  return (
    <section id="introduccion" className="ak-sec ak-crema">
      <div className="ak-cont ak-dos">
        <div className="ak-fijo">
          <Reveal>
            <Ceja>{introduction.eyebrow}</Ceja>
          </Reveal>
          <Reveal retardo={80}>
            <h2 className="ak-serif ak-h2">
              {introduction.titleLead} <em>{introduction.titleAccent}</em>
            </h2>
          </Reveal>
        </div>
        <div>
          {introduction.paragraphs.map((paragraph, i) => (
            <Reveal key={paragraph} retardo={i * 100}>
              <p className="ak-parrafo">{paragraph}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
