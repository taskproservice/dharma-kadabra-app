import { Reveal, type Vars } from "./shared";
export function Limpieza() {
  return (
    <section className="s cl" id="limpieza">
      <div className="wrap two">
        <Reveal className="rp">
          {["0s", "1.1s", "2.2s", "3.3s"].map((delay) => (
            <i key={delay} style={{ "--d": delay } as Vars} />
          ))}
        </Reveal>
        <Reveal style={{ "--rd": ".15s" } as Vars}>
          <p className="k">Limpieza y canalización</p>
          <h2>
            Soltar, escuchar, <em>volver a ti.</em>
          </h2>
          <ul className="steps">
            <li>
              <b>01</b>
              <span>
                <strong>Limpiar.</strong> Un momento de pausa para soltar lo que
                ya no necesitas cargar.
              </span>
            </li>
            <li>
              <b>02</b>
              <span>
                <strong>Canalizar.</strong> Abrimos el registro o las runas para
                escuchar lo que tu intuición ya sabe.
              </span>
            </li>
            <li>
              <b>03</b>
              <span>
                <strong>Integrar.</strong> Te llevas lo escuchado para vivirlo a
                tu ritmo, sin prisas.
              </span>
            </li>
          </ul>
          <p className="lead" style={{ fontSize: ".78rem", opacity: 0.75 }}>
            Un espacio de acompañamiento y reflexión. No sustituye el consejo
            médico, psicológico o legal, ni decide por ti.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
