"use client";

import Image from "next/image";
import { useEffect, type CSSProperties } from "react";
import { initMemoriaHero } from "../../docs/memoria-hero/hero.js";
import { akashicContent } from "../../data/akashic-content";

/** Hero final «La memoria del alma», animado por scroll desde el paquete aprobado. */
export function AkashicHero() {
  useEffect(() => initMemoriaHero(), []);

  return (
    <section id="mh-track" className="mh-track" aria-label="La memoria del alma">
      <div id="mh-stage" className="mh-stage">
        <div id="mh-sky" className="mh-sky" />
        <div className="mh-sun" />
        <div className="mh-moon" />
        <div className="mh-plate">
          <Image
            src="/media/mh-dorada.webp"
            alt="Mujer de blanco caminando por una playa de agua turquesa"
            width={2560}
            height={932}
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            unoptimized
          />
          <Image
            className="mh-n"
            src="/media/mh-noche.webp"
            alt=""
            width={2560}
            height={932}
            sizes="100vw"
            loading="eager"
            decoding="async"
            unoptimized
          />
        </div>
        <div className="mh-halo" />
        <div className="mh-shade" />
        <div className="mh-stones" aria-hidden="true">
          <i style={{ "--s": 9, "--d": "0s", left: "7%", "--bt": 15 } as CSSProperties}>ᛞ</i>
          <i style={{ "--s": 6, "--d": "-3s", left: "16%", "--bt": 7 } as CSSProperties}>ᚨ</i>
          <i style={{ "--s": 5, "--d": "-5s", left: "2%", "--bt": 5 } as CSSProperties}>ᚲ</i>
          <i style={{ "--s": 10, "--d": "-1s", right: "6%", "--bt": 13 } as CSSProperties}>ᛚ</i>
          <i style={{ "--s": 6, "--d": "-4s", right: "17%", "--bt": 6 } as CSSProperties}>ᛟ</i>
          <i style={{ "--s": 5, "--d": "-2s", right: "2%", "--bt": 4 } as CSSProperties}>ᛗ</i>
        </div>
        <div className="mh-grain" aria-hidden="true" />
        <div className="mh-copy">
          <p className="mh-k">DHARMA KADABRA · LA MEMORIA DEL ALMA</p>
          <h1>
            {akashicContent.hero.titleTop}
            <br />
            <span>{akashicContent.hero.titleBottom}</span>
          </h1>
          <p className="mh-p">
            Todo lo que tu alma ha vivido y aprendido habita en una memoria sutil. Abrimos ese espacio para escuchar sus respuestas, traer luz a tus encrucijadas y reconectar con tu verdad interior.
          </p>
          <div className="mh-cta">
            <a className="mh-b1" href="#reservar">
              Reservar mi lectura <span aria-hidden="true">→</span>
            </a>
            <a className="mh-b2" href="#intro">
              Conocer la tradición <span aria-hidden="true">↓</span>
            </a>
          </div>
          <a className="mh-link" href="/#rituales">
            Ver próximos rituales <span aria-hidden="true">→</span>
          </a>
          <p className="mh-meta">60 MINUTOS · LECTURA GUIADA · SESIÓN EN LÍNEA</p>
        </div>
      </div>
    </section>
  );
}
