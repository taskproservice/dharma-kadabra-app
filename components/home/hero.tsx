import Link from "next/link";

/**
 * Banner 3D de la home · portado de `fuente/page.html` (sección `#inicio`).
 *
 * La estructura es la del prototipo sin cambiar un nodo que `main.js` necesite:
 * `#inicio`, `#stage`, `#gl`, tres `.scene`, `#steps button` (3), `#count`,
 * `#prev`, `#next` y `#snd` con su `span`.
 *
 * Los CTA son enlaces reales del sitio (§6 del documento maestro): se fueron
 * los `data-demo` y el aviso de «Prototipo». «Quiénes somos» apunta al bloque
 * de Paola, que es donde vive esa historia hoy.
 */
export function HomeHero() {
  return (
    <section id="inicio">
      <div id="stage">
        <div className="rays" aria-hidden="true" />
        <div className="aura" aria-hidden="true" />
        <div className="aura" aria-hidden="true" />

        {/* Respaldo sin JS / sin WebGL: el `data-img` lo rellena main.js. */}
        <img className="fallback" data-img="flor" alt="" />

        <canvas
          id="gl"
          aria-label="Talismanes flotando en 3D. Pasa el cursor o tócalos."
        />

        <div className="scene s1">
          <p className="kicker">Escucha lo que tu alma ya sabe</p>
          <h1>
            Tu camino
            <br />
            interior merece
            <br />
            ser <em>escuchado.</em>
          </h1>
          <p className="lead">Rituales, lecturas y acompañamiento consciente para cada etapa.</p>
          <div className="cta">
            <Link className="btn gold" href="/tienda">
              Explorar colección →
            </Link>
            <a className="btn glass" href="#paola">
              Quiénes somos
            </a>
          </div>
        </div>

        <div className="scene s2">
          <h2>
            DHARMA <span>KADABRA</span>
          </h2>
          <p>Talismanes maestros · Registros akáshicos</p>
        </div>

        <div className="scene s3">
          <p>Conecta · Transforma · Armoniza</p>
        </div>

        <div className="ctrl">
          <div id="steps">
            <b id="count">01</b>
            <span>/ 03</span>
            <button type="button" aria-label="Escena 1" />
            <button type="button" aria-label="Escena 2" />
            <button type="button" aria-label="Escena 3" />
          </div>
          <button id="snd" type="button" aria-pressed="false" aria-label="Sonido">
            <i />
            <span>Activar sonido</span>
          </button>
          <div>
            <button className="round" id="prev" type="button" aria-label="Anterior">
              ←
            </button>
            <button className="round" id="next" type="button" aria-label="Siguiente">
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
