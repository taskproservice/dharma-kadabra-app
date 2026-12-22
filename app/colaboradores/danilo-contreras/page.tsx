/**
 * Danilo Contreras · landing de colaborador.
 *
 * Sigue el orden y la dirección de arte de la documentación del Ingeniero
 * (`docs/references/colaboradores/danilo-contreras.md`), con la cabecera y el
 * pie del sitio en lugar de los suyos.
 *
 * No envía JavaScript propio: el movimiento es CSS (`danilo.css`). Con «reducir
 * movimiento», o en navegadores sin animaciones ligadas al scroll, la página se
 * ve completa y quieta.
 */

import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider } from "@/components/dk/ui";
import { contacto, danilo } from "@/lib/data/danilo-contreras";
import "./danilo.css";

export const metadata: Metadata = {
  title: "Danilo Contreras · Dharma Kadabra",
  description:
    "Danilo Contreras · Dharma Kadabra. Acompañamiento personalizado para elevar tu conciencia, armonizar tu energía y descubrir tu propósito.",
  alternates: { canonical: danilo.ruta },
};

const ICONOS: Record<(typeof danilo.areas)[number]["id"], ReactNode> = {
  equilibrio: (
    <>
      <circle cx="24" cy="24" r="16" />
      <path d="M24 8v32M8 24h32" opacity=".45" />
      <circle cx="24" cy="24" r="5" />
    </>
  ),
  conciencia: (
    <>
      <path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" />
      <circle cx="24" cy="24" r="6" />
      <circle cx="24" cy="24" r="1.6" fill="currentColor" />
    </>
  ),
  potencial: (
    <>
      <path d="M24 6c2 8 8 12 8 20a8 8 0 0 1-16 0c0-8 6-12 8-20z" />
      <path d="M24 44V30M17 38l7-8 7 8" opacity=".5" />
    </>
  ),
  dimension: (
    <>
      <circle cx="24" cy="12" r="4" />
      <circle cx="24" cy="24" r="4" />
      <circle cx="24" cy="36" r="4" />
      <path d="M24 16v4M24 28v4" />
      <path d="M8 24h8M32 24h8" opacity=".45" />
    </>
  ),
};

const PETALOS = Array.from({ length: 12 }, (_, i) => i * 30);

/** Mandala de doce pétalos de la documentación. Decorativo. */
function Mandala() {
  return (
    <svg
      className="dc-mandala"
      viewBox="-200 -200 400 400"
      fill="none"
      stroke="currentColor"
      strokeWidth=".9"
      aria-hidden="true"
    >
      {[190, 150, 112, 76].map((radio, i) => (
        <circle key={radio} r={radio} strokeDasharray={i % 2 ? "2 7" : undefined} opacity={0.9 - i * 0.15} />
      ))}
      {PETALOS.map((giro) => (
        <g key={giro} transform={`rotate(${giro})`}>
          <path d="M0-76C18-112 18-150 0-186C-18-150-18-112 0-76Z" opacity=".55" />
          <circle cy="-190" r="3.2" fill="currentColor" stroke="none" />
        </g>
      ))}
    </svg>
  );
}

/** Motas de polvo dorado. Decorativas: sin movimiento no se dibujan. */
function Polvo() {
  return (
    <div className="dc-polvo" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--x": `${(i * 37) % 100}%`,
              "--tam": `${2 + (i % 4)}px`,
              "--dura": `${11 + ((i * 7) % 11)}s`,
              "--desfase": `${-((i * 17) % 12)}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Párrafo que pasa de bronce a tinta palabra por palabra al leerlo. Las
 * palabras son texto normal: lectores de pantalla y selección no lo notan.
 */
function Palabras({ texto }: { texto: string }) {
  const palabras = texto.split(" ");
  return (
    <p className="dc-palabras" style={{ "--total": palabras.length } as CSSProperties}>
      {palabras.map((palabra, i) => (
        <Fragment key={i}>
          <span style={{ "--i": i } as CSSProperties}>{palabra}</span>{" "}
        </Fragment>
      ))}
    </p>
  );
}

export default function DaniloContrerasPage() {
  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="danilo">
        <div className="dc-progreso" aria-hidden="true" />

        <section className="dc-hero">
          <div className="dc-retrato">
            <Image
              {...danilo.foto}
              alt={danilo.foto.alt}
              priority
              sizes="(max-width: 560px) 190vw, (max-width: 960px) 120vw, 64vw"
            />
          </div>
          <div className="dc-halo">
            <Mandala />
          </div>
          <Polvo />
          <div className="dc-hero-texto">
            <h1>{danilo.nombre}</h1>
            <p className="dc-especialidad">{danilo.especialidad}</p>
            <p className="dc-entrada">{danilo.entrada}</p>
            <div className="dc-acciones">
              <a className="dc-btn" href={contacto.href}>
                Agendar mi acompañamiento
              </a>
              <a className="dc-btn dc-btn-linea" href="#enfoque">
                Conocer el enfoque
              </a>
            </div>
          </div>
        </section>

        <section className="dc-seccion">
          <div className="dc-ancho dc-angosto">
            <h2 className="dc-ceja">Quién te acompaña</h2>
            <Palabras texto={danilo.intro} />
          </div>
        </section>

        <section id="enfoque" className="dc-seccion dc-arena">
          <div className="dc-ancho dc-enfoque">
            <div className="dc-fijo">
              <p className="dc-ceja">Mi enfoque</p>
              <h2>
                Saber ancestral, <em>trabajo energético</em>
              </h2>
              <Mandala />
            </div>
            <div>
              <p className="dc-parrafo">{danilo.enfoque}</p>
              <ul className="dc-pilares">
                {danilo.pilares.map((pilar) => (
                  <li key={pilar.titulo} className="dc-deriva">
                    <h3>{pilar.titulo}</h3>
                    <p>{pilar.texto}</p>
                  </li>
                ))}
              </ul>
              <ul className="dc-etiquetas">
                {danilo.etiquetas.map((etiqueta) => (
                  <li key={etiqueta}>{etiqueta}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="acompanamiento" className="dc-seccion">
          <div className="dc-ancho">
            <div className="dc-encabezado">
              <p className="dc-ceja">Un camino a tu medida</p>
              <h2>
                Un acompañamiento <em>personalizado</em>
              </h2>
              <p className="dc-parrafo">{danilo.personalizado}</p>
            </div>
            <ul className="dc-areas">
              {danilo.areas.map((area) => (
                <li key={area.id} className="dc-deriva">
                  <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {ICONOS[area.id]}
                  </svg>
                  <h3>{area.titulo}</h3>
                  <p>{area.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="dc-seccion dc-creencia">
          <Mandala />
          <Polvo />
          <div className="dc-ancho dc-angosto">
            <h2 className="dc-ceja">Lo que creo</h2>
            <p className="dc-frase">{danilo.creencia}</p>
            <ul className="dc-cuatro">
              {danilo.creenciaPalabras.map((palabra, i) => (
                <li key={palabra} style={{ "--i": i } as CSSProperties}>
                  {palabra}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="dc-seccion dc-arena dc-mision">
          <div className="dc-ancho dc-angosto">
            <h2 className="dc-ceja">Mi misión</h2>
            <Palabras texto={danilo.mision} />
          </div>
        </section>

        <section id="contacto" className="dc-seccion dc-contacto">
          <div className="dc-ancho dc-angosto">
            <h2>
              Recorre tu propio <em>camino espiritual</em>
            </h2>
            <p className="dc-parrafo">
              Agenda una conversación y da el primer paso hacia una vida con mayor conciencia, dirección y plenitud.
            </p>
            <a className="dc-btn dc-btn-tinta" href={contacto.href}>
              {contacto.accion}
            </a>
            {/* A la vista, para quien no tiene un programa de correo configurado. */}
            <a className="dc-correo" href={`mailto:${contacto.correo}`}>
              {contacto.correo}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
