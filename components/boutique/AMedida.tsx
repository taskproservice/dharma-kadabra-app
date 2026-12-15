"use client";

import { useState } from "react";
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
};

export function AMedida({ correo = "hola@dharmakadabra.mx", whatsapp, runasHref }: Props) {
  const [pieza, setPieza] = useState(PIEZAS[0]);
  const [intencion, setIntencion] = useState(INTENCIONES[0]);
  const [nota, setNota] = useState("");
  const texto = `Hola, quiero una pieza hecha a mi medida.\nPieza: ${pieza}\nIntención: ${intencion}${nota ? `\nSobre mí: ${nota}` : ""}`;
  const canalWhatsApp = Boolean(whatsapp && isWhatsAppReady(whatsapp));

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
    <section className="bq-medida" aria-labelledby="a-medida">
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
        {grupo("¿Qué imaginas?", PIEZAS, pieza, setPieza)}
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
          envías.
        </p>
      </div>
    </section>
  );
}
