"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  agendarRunaHref,
  comprarRunaHref,
  informesRunaHref,
  type Acompanante,
  type Runa,
} from "@/lib/runas-pedido";
import { PIEDRA_NEUTRA, claseGlifo, colorDe, type Vars } from "./escena";
import type { Lectura } from "./hero";

function Avatar({ persona }: { persona: Acompanante }) {
  const { foto } = persona;
  return (
    <span className="av" aria-hidden="true">
      {foto ? (
        <Image
          src={foto.src}
          alt=""
          width={96}
          height={96}
          sizes="96px"
          style={{ objectPosition: foto.encuadre, transform: `scale(${foto.zoom})`, transformOrigin: foto.encuadre }}
        />
      ) : (
        persona.iniciales
      )}
    </span>
  );
}

export function Pedir({
  runas,
  acompanantes,
  lectura,
  elegida,
  onElegir,
}: {
  runas: Runa[];
  acompanantes: Acompanante[];
  lectura: Lectura;
  /** Índice de la runa elegida; `null` = la elige el acompañante. */
  elegida: number | null;
  onElegir: (indice: number | null) => void;
}) {
  // Por defecto, «Quien esté disponible» (la última opción).
  const [slug, setSlug] = useState(acompanantes[acompanantes.length - 1].slug);
  const persona = acompanantes.find((item) => item.slug === slug)!;
  const runa = elegida === null ? null : runas[elegida];

  return (
    <div className="pd-w">
      <div>
        <p className="k rv">Pide tu runa</p>
        <h2 className="rv" id="pedir-titulo" tabIndex={-1}>
          Tres pasos para <em>tenerla contigo.</em>
        </h2>
        <p className="lead rv">
          Elige la runa, elige quién te acompaña y decide cómo seguir: comprarla en la tienda o agendar tu
          lectura.
        </p>

        <div className="pd-b rv" role="group" aria-labelledby="pedir-runa">
          <h3 id="pedir-runa">
            <b aria-hidden="true">01</b>Tu runa
          </h3>
          <div className="rg">
            {runas.map((item, i) => (
              <button
                key={item.id}
                type="button"
                title={item.nombre}
                aria-label={`${item.nombre}, ${item.palabra}`}
                aria-pressed={i === elegida}
                onClick={() => onElegir(i)}
              >
                {item.glifo}
              </button>
            ))}
          </div>
          <button type="button" className="btn b2 draw" aria-pressed={elegida === null} onClick={() => onElegir(null)}>
            Que me elijan una
          </button>
        </div>

        <div className="pd-b rv" role="group" aria-labelledby="pedir-acompanante">
          <h3 id="pedir-acompanante">
            <b aria-hidden="true">02</b>Tu acompañante
          </h3>
          <div className="cp">
            {acompanantes.map((item) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={item.slug === slug}
                onClick={() => setSlug(item.slug)}
              >
                <Avatar persona={item} />
                <b>{item.nombre}</b>
                <small>{item.rol}</small>
                <span>{item.especialidad}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pd-b rv">
          <h3>
            <b aria-hidden="true">03</b>Cómo seguir
          </h3>
          <p className="lead">
            Usa el resumen <span className="solo-ancho">de la derecha</span>: compra tu runa en la tienda, agenda
            tu lectura o pide información. Todo llega con tu runa y tu acompañante ya elegidos.
          </p>
        </div>
      </div>

      <aside className="pd-s rv" aria-label="Resumen de tu pedido">
        <p className="k">Tu resumen</p>
        <div className="pd-pv" aria-hidden="true">
          <i
            className={elegida === null ? "" : claseGlifo(elegida)}
            style={{ "--c": elegida === null ? PIEDRA_NEUTRA : colorDe(elegida) } as Vars}
          >
            {runa?.glifo ?? "?"}
          </i>
        </div>
        <dl className="sm" aria-live="polite">
          <div>
            <dt>Runa</dt>
            <dd>{runa ? `${runa.glifo} ${runa.nombre} · ${runa.palabra}` : "La que me elijan"}</dd>
          </div>
          <div>
            <dt>Acompañante</dt>
            <dd>{persona.nombre}</dd>
          </div>
          <div>
            <dt>Lectura</dt>
            <dd>
              {lectura.duracion} · {lectura.precio}
            </dd>
          </div>
        </dl>
        <p className="pd-pago">{lectura.pago}</p>
        <div className="ac">
          <Link className="btn b1" href={comprarRunaHref(runa?.id ?? null, slug)} prefetch={false}>
            Comprar mi runa en la tienda
          </Link>
          <Link className="btn b2" href={agendarRunaHref(runa?.id ?? null, slug)} prefetch={false}>
            Agendar mi lectura de runas
          </Link>
          <a className="btn b2" href={informesRunaHref(runa, persona)}>
            Pedir información
          </a>
          <small>La runa personalizada se diseña contigo en la tienda. El precio se confirma al armarla.</small>
        </div>
      </aside>
    </div>
  );
}
