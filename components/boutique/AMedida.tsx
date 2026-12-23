"use client";

import { useEffect, useRef, useState } from "react";
import { RUNA_ELIGE_POR_MI, type Acompanante, type Runa } from "@/lib/runas-pedido";
import { isWhatsAppReady, normalizeWhatsAppDigits } from "@/lib/whatsapp-order";
import "./boutique.css";

const PIEZAS = ["Pulsera", "Collar", "Amuleto", "Aún no sé"];
const INTENCIONES = ["Protección", "Abundancia", "Amor", "Claridad", "Calma", "Nuevo comienzo"];

export function enlaceContacto(asunto: string, texto: string, correo: string, whatsapp?: string) {
  if (whatsapp && isWhatsAppReady(whatsapp)) {
    const telefono = normalizeWhatsAppDigits(whatsapp);
    return `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;
  }

  return `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`;
}

type Props = {
  correo?: string;
  whatsapp?: string;
  runasHref?: string;
  /** Runa y acompañante elegidos en `/lecturas/runas`. */
  pedidoRuna?: {
    runa: string;
    acompanante: string;
    runas: Runa[];
    acompanantes: Acompanante[];
  };
};

export function AMedida({ correo = "hola@dharmakadabra.mx", whatsapp, runasHref, pedidoRuna }: Props) {
  const seccion = useRef<HTMLElement>(null);
  const piezas = pedidoRuna ? ["Runa", ...PIEZAS] : PIEZAS;
  const [pieza, setPieza] = useState(piezas[0]);
  const [runaId, setRunaId] = useState(pedidoRuna?.runa);
  const [slug, setSlug] = useState(pedidoRuna?.acompanante);
  const [intencion, setIntencion] = useState(INTENCIONES[0]);
  const [nota, setNota] = useState("");
  // Se guardan en el pedido, que es el mensaje: hoy la tienda no cobra en línea.
  const runa = pedidoRuna?.runas.find((item) => item.id === runaId);
  const acompanante = pedidoRuna?.acompanantes.find((item) => item.slug === slug);
  const lineasRuna = pedidoRuna
    ? `\nRuna: ${runa ? `${runa.nombre} · ${runa.palabra}` : "la elige mi acompañante"}\nAcompañante: ${acompanante?.nombre}`
    : "";
  const texto = `Hola, quiero una pieza hecha a mi medida.\nPieza: ${pieza}${lineasRuna}\nIntención: ${intencion}${nota ? `\nSobre mí: ${nota}` : ""}`;
  const canalWhatsApp = Boolean(whatsapp && isWhatsAppReady(whatsapp));

  // Quien llega con una runa elegida aterriza en el configurador, no en el hero.
  const conPedido = Boolean(pedidoRuna);
  useEffect(() => {
    if (!conPedido) return;
    // El catálogo de arriba cambia de alto mientras carga: se vuelve a alinear
    // hasta que la persona toma el control del desplazamiento.
    const alinear = () => seccion.current?.scrollIntoView({ block: "start", behavior: "instant" });
    const observador = new ResizeObserver(alinear);
    const gestos = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const soltar = () => {
      observador.disconnect();
      gestos.forEach((gesto) => window.removeEventListener(gesto, soltar));
      window.clearTimeout(limite);
    };
    const limite = window.setTimeout(soltar, 6000);
    gestos.forEach((gesto) => window.addEventListener(gesto, soltar, { passive: true }));
    observador.observe(document.body);
    alinear();
    return soltar;
  }, [conPedido]);

  const grupo = (titulo: string, opciones: string[], valor: string, seleccionar: (valor: string) => void) => (
    <fieldset>
      <legend>{titulo}</legend>
      {opciones.map((opcion) => (
        <button
          key={opcion}
          type="button"
          aria-pressed={valor === opcion}
          onClick={() => seleccionar(opcion)}
        >
          {opcion}
        </button>
      ))}
    </fieldset>
  );

  return (
    <section ref={seccion} id="personalizado" className="bq-medida" aria-labelledby="a-medida">
      <div>
        <p className="bq-ceja">Diseño personalizado</p>
        <h2 id="a-medida" className="font-serif">
          Lo diseñamos <em>a tu medida.</em>
        </h2>
        <p>
          Si ninguna pieza te llamó, quizá la tuya todavía no existe. Cuéntanos tu intención y la
          creamos contigo.
        </p>
        {runasHref ? (
          <a href={runasHref} className="bq-enlace">
            Consultar las runas
          </a>
        ) : null}
      </div>
      <div className="bq-forma">
        {grupo("¿Qué imaginas?", piezas, pieza, setPieza)}
        {pedidoRuna ? (
          <>
            <label className="bq-runa">
              <span>Tu runa</span>
              <select value={runaId} onChange={(evento) => setRunaId(evento.target.value)}>
                <option value={RUNA_ELIGE_POR_MI}>Que la elija mi acompañante</option>
                {pedidoRuna.runas.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre} · {item.palabra}
                  </option>
                ))}
              </select>
            </label>
            {grupo(
              "Tu acompañante",
              pedidoRuna.acompanantes.map((item) => item.nombre),
              acompanante?.nombre ?? "",
              (nombre) => setSlug(pedidoRuna.acompanantes.find((item) => item.nombre === nombre)?.slug),
            )}
          </>
        ) : null}
        {grupo("¿Con qué intención?", INTENCIONES, intencion, setIntencion)}
        <textarea
          value={nota}
          onChange={(evento) => setNota(evento.target.value)}
          maxLength={400}
          rows={2}
          aria-label="Cuéntanos algo de ti (opcional)"
          placeholder="Cuéntanos algo de ti (opcional)"
        />
        <a className="bq-comprar" href={enlaceContacto("Pieza a mi medida", texto, correo, whatsapp)}>
          Contáctame
        </a>
        <p className="bq-nota">
          Se abre tu {canalWhatsApp ? "WhatsApp" : "correo"} con el mensaje listo. Tú decides si lo
          envías.{pedidoRuna ? " Te confirmamos el precio de tu runa antes de pagar." : null}
        </p>
      </div>
    </section>
  );
}
