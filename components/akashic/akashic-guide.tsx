import Image from "next/image";
import Link from "next/link";
import { akashicAgendaHref, akashicContent } from "@/data/akashic-content";
import { Reveal } from "./akashic-motion";
import { Ceja } from "./akashic-shared";

const { guide, hero } = akashicContent;

export function AkashicGuide() {
  return (
    <section id="guia" className="ak-sec ak-crema">
      <div className="ak-cont ak-guia">
        <Reveal tipo="left" className="ak-guia-foto">
          <Image
            src={guide.photo}
            alt={guide.name}
            fill
            sizes="(max-width: 980px) min(420px, 90vw), 420px"
            style={{ objectFit: "cover", objectPosition: guide.focus }}
          />
        </Reveal>
        <div>
          <Reveal>
            <Ceja>{guide.eyebrow}</Ceja>
          </Reveal>
          <Reveal retardo={80}>
            <h2 className="ak-serif ak-h2">{guide.name}</h2>
          </Reveal>
          <Reveal retardo={140}>
            <p className="ak-guia-rol">{guide.role}</p>
          </Reveal>
          <Reveal retardo={200}>
            <p className="ak-parrafo">{guide.text}</p>
          </Reveal>
          <Reveal retardo={260}>
            <Link className="ak-btn" href={akashicAgendaHref}>
              {hero.primaryCta}
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
