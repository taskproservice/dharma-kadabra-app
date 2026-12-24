import Image from "next/image";
import Link from "next/link";
import { cssVars } from "@/components/akashic/akashic-shared";
import { planesContent } from "@/data/planes-content";
import { Reveal } from "./planes-motion";
import { Ceja, Flecha, Mas, Palomita, Polvo } from "./planes-shared";

const { hero, cinta, planes, colaboradores, horario, mas, faq } = planesContent;

export function PlanesHero() {
  return (
    <section className="pl-hero">
      <div className="pl-capa pl-halo" aria-hidden="true" />
      <svg className="pl-capa pl-anillos" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
        {[190, 150, 110].map((r) => (
          <circle key={r} r={r} strokeWidth=".6" strokeDasharray={r === 150 ? "2 6" : undefined} />
        ))}
        <path d="M0 -190 L0 190 M-190 0 L190 0" strokeWidth=".4" />
      </svg>
      <Polvo n={22} />
      <div className="pl-cont pl-hero-grid">
        <div className="pl-hero-texto">
          <p className="pl-ceja pl-hi" style={cssVars({ "--i": 0 })}>
            <i aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="font-serif pl-hi" style={cssVars({ "--i": 1 })}>
            Tu camino espiritual, <em>a tu medida.</em>
          </h1>
          <p className="pl-lead pl-hi" style={cssVars({ "--i": 2 })}>{hero.lead}</p>
          <ul className="pl-chips pl-hi" style={cssVars({ "--i": 3 })}>
            {hero.chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
          <div className="pl-acc pl-hi" style={cssVars({ "--i": 4 })}>
            <a className="pl-btn" href="#planes">
              Ver planes <Flecha />
            </a>
            <Link className="pl-btn pl-btn-linea" href="/agenda">Agenda tu sesión</Link>
          </div>
        </div>
        <div className="pl-fotos pl-hi" style={cssVars({ "--i": 3 })}>
          {colaboradores.map((persona, i) => (
            <figure key={persona.slug} className={`pl-foto pl-foto-${i}`}>
              <Image src={persona.photo} alt="" fill priority={i === 0} sizes="(max-width: 980px) 50vw, 300px" style={{ objectPosition: persona.focus }} />
              <figcaption>
                <b className="font-serif">{persona.name}</b>
                <span>{persona.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="pl-bajar" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}

export function PlanesCinta() {
  return (
    <div className="pl-cinta" aria-hidden="true">
      <div className="pl-cinta-pista font-serif">
        {[0, 1, 2].map((vuelta) => (
          <span key={vuelta}>
            {cinta.map((palabra) => (
              <span key={palabra}>
                {palabra} <i />{" "}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PlanesTarjetas() {
  return (
    <section className="pl-sec pl-crema" id="planes" aria-labelledby="pl-planes-titulo">
      <div className="pl-cont">
        <Reveal>
          <div className="pl-encab">
            <Ceja>Planes</Ceja>
            <h2 id="pl-planes-titulo" className="font-serif pl-h2">
              Elige cómo quieres <em>acompañarte</em>
            </h2>
            <p className="pl-parrafo">{planes.intro}</p>
          </div>
        </Reveal>
        <div className="pl-planes">
          {planes.items.map((plan, i) => (
            <Reveal key={plan.name} retardo={i * 120} tipo={(["left", "zoom", "right"] as const)[i]}>
              <article className={`pl-plan ${plan.featured ? "pl-plan-top" : ""}`}>
                {plan.featured ? <span className="pl-sello">Membresía anual</span> : null}
                <small>{plan.eyebrow}</small>
                <h3 className="font-serif">{plan.name}</h3>
                <p className="pl-plan-s">{plan.essence}</p>
                <p className="pl-precio">
                  <b className="font-serif">{plan.price}</b> <span>{plan.unit}</span>
                </p>
                <ul>
                  {plan.features.map((texto) => (
                    <li key={texto}>
                      <Palomita />
                      {texto}
                    </li>
                  ))}
                </ul>
                {/* Sin prefetch: los CTA apuntan a `/lecturas/akashicos`; el router
                    debe pedir la lectura al servidor, no servir caché previa. */}
                <Link
                  className={`pl-btn ${plan.featured ? "" : "pl-btn-linea"}`}
                  href={plan.cta.href}
                  prefetch={false}
                >
                  {plan.cta.label}
                  {plan.featured ? <Flecha /> : <span className="sr-only">: {plan.name}</span>}
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlanesColaboradores() {
  return (
    <section className="pl-sec pl-arena" id="colaboradores" aria-labelledby="pl-colaboradores-titulo">
      <div className="pl-cont">
        <Reveal>
          <div className="pl-encab">
            <Ceja>Atención con un colaborador</Ceja>
            <h2 id="pl-colaboradores-titulo" className="font-serif pl-h2">
              Quién te <em>acompaña</em>
            </h2>
            <p className="pl-parrafo">{planesContent.colaboradoresIntro}</p>
          </div>
        </Reveal>
        <div className="pl-cols">
          {colaboradores.map((persona, i) => (
            <Reveal key={persona.slug} retardo={i * 130}>
              <article className="pl-col">
                <div className="pl-col-foto">
                  <Image src={persona.photo} alt={`Retrato de ${persona.name}`} fill sizes="(max-width: 980px) 460px, 380px" style={{ objectPosition: persona.focus }} />
                  <span className="pl-col-dur">{planes.items[0].unit}</span>
                </div>
                <div className="pl-col-cuerpo">
                  <h3 className="font-serif">{persona.name}</h3>
                  <p className="pl-col-rol">{persona.role}</p>
                  <p className="pl-col-res">{persona.summary}</p>
                  <p className="pl-col-precio">Consulta tu tarifa al agendar</p>
                  <div className="pl-acc">
                    <Link className="pl-btn pl-btn-sm" href={`/agenda?guia=${persona.slug}`}>
                      Agendar con {persona.name.split(" ")[0]}
                    </Link>
                    {persona.profile ? (
                      <Link className="pl-btn pl-btn-sm pl-btn-linea" href={persona.profile}>
                        Ver perfil <span className="sr-only">de {persona.name}</span>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlanesHorario() {
  return (
    <section className="pl-sec pl-tinta" aria-labelledby="pl-horario-titulo">
      <Polvo n={14} />
      <div className="pl-cont pl-centro">
        <Reveal>
          <Ceja clara>Horario de atención</Ceja>
          <h2 id="pl-horario-titulo" className="font-serif pl-h2">
            De <em>{horario.desde}</em> a <em>{horario.hasta}</em> hrs
          </h2>
        </Reveal>
        <Reveal>
          <div className="pl-reloj" aria-hidden="true">
            <div className="pl-reloj-barra">
              <div />
            </div>
            <ul>
              {["09", "12", "15", "18"].map((hora) => (
                <li key={hora}>
                  <i />
                  {hora}:00
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal retardo={100}>
          <p className="pl-aviso">Sujeto a horario o disponibilidad de agenda de los colaboradores.</p>
        </Reveal>
      </div>
    </section>
  );
}

export function PlanesMas() {
  return (
    <section className="pl-sec pl-crema" aria-labelledby="pl-mas-titulo">
      <div className="pl-cont">
        <Reveal>
          <div className="pl-encab">
            <Ceja>Más en Dharma Kadabra</Ceja>
            <h2 id="pl-mas-titulo" className="font-serif pl-h2">
              Todo para tu <em>proceso</em>
            </h2>
          </div>
        </Reveal>
      </div>
      <div className="pl-lateral">
        {mas.map((item, i) => (
          <Link key={item.title} className="pl-lat" href={item.href} prefetch={false}>
            <span className="pl-lat-n font-serif" aria-hidden="true">0{i + 1}</span>
            <h3 className="font-serif">{item.title}</h3>
            <p>{item.text}</p>
            <span className="pl-lat-ir">
              Explorar <Flecha />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PlanesFaq() {
  return (
    <section className="pl-sec pl-arena" aria-labelledby="pl-faq-titulo">
      <div className="pl-cont pl-dos">
        <div className="pl-fijo">
          <Reveal tipo="left">
            <Ceja>Antes de empezar</Ceja>
            <h2 id="pl-faq-titulo" className="font-serif pl-h2">
              Preguntas <em>frecuentes</em>
            </h2>
          </Reveal>
        </div>
        <div className="pl-faq">
          {faq.map(({ q, a }, i) => (
            <details key={q} className="pl-fq" name="pl-faq" open={i === 0}>
              <summary>
                <h3 className="font-serif">{q}</h3>
                <Mas />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlanesCierre() {
  return (
    <section className="pl-sec pl-cta pl-centro" aria-labelledby="pl-cierre-titulo">
      <Polvo n={18} />
      <div className="pl-cont">
        <Reveal tipo="zoom">
          <h2 id="pl-cierre-titulo" className="font-serif pl-h2">
            Da el primer paso, <em>hoy</em>
          </h2>
          <p className="pl-cta-p">{planesContent.cta}</p>
          <div className="pl-acc pl-centrar">
            <Link className="pl-btn pl-btn-oscuro" href="/planes/membresia">
              Quiero mi membresía <Flecha />
            </Link>
            <Link className="pl-btn pl-btn-linea" href="/agenda">Agenda tu sesión</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
