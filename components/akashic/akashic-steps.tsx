import { Reveal } from "./akashic-motion";
import { Ceja } from "./akashic-shared";

/** Encabezado centrado + pasos numerados sobre un filete. Lo usan Método y Proceso. */
export function AkashicSteps({
  eyebrow,
  titleLead,
  titleAccent,
  steps,
}: {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  steps: { number: string; title: string; text: string }[];
}) {
  return (
    <div className="ak-cont">
      <div className="ak-encab">
        <Reveal>
          <Ceja centrada>{eyebrow}</Ceja>
        </Reveal>
        <Reveal retardo={80}>
          <h2 className="ak-serif ak-h2">
            {titleLead} <em>{titleAccent}</em>
          </h2>
        </Reveal>
      </div>
      <ol className={`ak-pasos ${steps.length === 4 ? "ak-pasos-4" : ""}`}>
        {steps.map((step, i) => (
          <Reveal as="li" key={step.number} retardo={i * 150} className="ak-paso">
            <b className="ak-serif" aria-hidden="true">
              {step.number}
            </b>
            <h3 className="ak-serif">{step.title}</h3>
            <p>{step.text}</p>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
