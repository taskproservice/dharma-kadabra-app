/**
 * Landing · Dharma Kadabra 2027
 *
 * Portado del prototipo de Claude (`page.html`) a Next.js. Mantiene el orden y
 * la estética del original (píldora flotante, hero tipográfico, manifiesto con
 * palabras que se iluminan al hacer scroll, Paola, rituales, equipo, pilares,
 * beneficios y cierre) pero con datos REALES:
 *
 * - Equipo → `GET /api/collaborators` (con respaldo editorial si la DB falla).
 * - Eventos → `GET /api/events` (sección de rituales).
 * - Servicios → `AGENDABLE_SERVICES` (coinciden con `POST /api/appointments`).
 * - Tour → `GET /api/tour` (si no hay video, no se muestra el disparador).
 *
 * El newsletter del footer conserva su aviso «Próximamente» hasta conectar
 * el proveedor de correo.
 */

import { Fragment } from "react";
import "@/components/dk/dk-home.css";
import "@/components/dk/dk-hero.css";
import Image from "next/image";
import Link from "next/link";
import { DkIcon, SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import {
  ATMOSPHERE,
  DK_IMAGES,
  SERVICE_SYMBOL_IMAGE,
} from "@/components/dk/media";
import {
  DkButtonLink,
  DkContainer,
  DkSection,
  DkSeal,
  DkToastProvider,
  Kicker,
  SectionHead,
  SectionTitle,
} from "@/components/dk/ui";
import { LunarStrip } from "@/components/dk/lunar-strip";
import { Cursor } from "@/components/dk/Cursor";
import { Experiencia } from "@/components/dk/Experiencia";
import { HiloChakras } from "@/components/dk/HiloChakras";
import { HomeHero } from "@/components/home/hero";
import { FadeToBlackLink } from "@/components/home/fade-to-black-link";
import { ChakrasSection } from "@/components/home/chakras-section";
import { CicloLunar } from "@/components/home/ciclo-lunar";
import { collaborators as fallbackTeam } from "@/lib/data/collaborators";
import { danilo } from "@/lib/data/danilo-contreras";
import { lecturaHref, services } from "@/lib/data/services";

/* -------------------------------------------------------------------------- */
/*  Datos editoriales                                                         */
/* -------------------------------------------------------------------------- */

/** Manifiesto: cada palabra se ilumina al entrar en pantalla. */
const MANIFESTO = [
  { text: "Nacimos para recordarte", em: false },
  { text: "que la sabiduría", em: false },
  { text: "no está fuera de ti:", em: true },
  { text: "vive en tu cuerpo,", em: false },
  { text: "en tus ciclos y en tu silencio.", em: false },
  { text: "Aquí la escuchamos juntos.", em: true },
] as const;

const PILLARS = [
  {
    title: "Sabiduría viva",
    text: "Tradiciones ancestrales compartidas con cuidado, contexto y corazón.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
      </svg>
    ),
  },
  {
    title: "Acompañamiento humano",
    text: "Guías y especialistas que te escuchan sin juicios y a tu propio ritmo.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20z" />
      </svg>
    ),
  },
  {
    title: "Prácticas para tu día",
    text: "Rituales, recursos y momentos de pausa que caben en la vida real.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m11 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      </svg>
    ),
  },
] as const;

const BENEFITS = [
  { title: "Sesiones personalizadas", text: "Con guías de confianza, a tu medida." },
  { title: "Biblioteca viva", text: "Audios, rituales y recursos para cada ciclo." },
  { title: "Agenda flexible", text: "Reserva a tu ritmo, desde donde estés." },
  { title: "Comunidad", text: "Personas que crecen y aprenden contigo." },
] as const;

/* -------------------------------------------------------------------------- */
/*  Página                                                                    */
/* -------------------------------------------------------------------------- */

export default function HomePage() {
  return (
    <DkToastProvider>
      {/* El contenedor no crea un scrollport ni un bloque de transformación:
          Génesis conserva sticky y los indicadores/cursor permanecen fixed. */}
      <div className="dk-home">
        <Experiencia />
        <SiteHeader />
        <main className="overflow-x-clip bg-dk-crema text-dk-cafe">
          <HomeHero />
          <LunarStrip />
          <ChakrasSection />
          <Manifesto />
          <Founder />
          <Rituals />
          <Services />
          <Team />
          <Colaboradores />
          <Pillars />
          <Benefits />
          <Closing />
          <HiloChakras />
        </main>
        <SiteFooter />
        <Cursor />
      </div>
    </DkToastProvider>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Manifiesto                                                             */
/* -------------------------------------------------------------------------- */

function Manifesto() {
  return (
    <DkSection id="manifiesto" bleed dataChakra={1} dataChakraNombre="Manifiesto">
      <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-2 lg:items-center">
        <div className="px-[clamp(20px,6vw,104px)] py-[clamp(72px,8vw,130px)]">
          <Kicker dataDk="aparece">Nuestro manifiesto</Kicker>
          <p id="frase" data-dk="titulo" aria-label={MANIFESTO.map((line) => line.text).join(" ")}>
            {MANIFESTO.map((line, lineIndex) => {
              const words = line.text.split(" ").map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 ? " " : null}
                  <span className={`dk-manifiesto-palabra${line.em ? " em" : ""}`}>{word}</span>
                </Fragment>
              ));
              return (
                <Fragment key={lineIndex}>
                  {lineIndex > 0 ? " " : null}
                  {line.em ? <em>{words}</em> : words}
                </Fragment>
              );
            })}
          </p>
          <div data-dk="aparece" className="mt-9 border-t border-dk-linea pt-6">
            <p className="font-serif text-lg italic text-dk-oro-tinta">
              «La sabiduría no se enseña: se recuerda.»
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[.24em] text-dk-humo">
              Paola Hernández · Fundadora
            </p>
          </div>
        </div>

        <div data-dk="foto" className="relative aspect-[16/9] min-h-[220px] overflow-hidden bg-dk-arena">
          <Image
            src={DK_IMAGES.taller}
            alt="Manos del taller eligiendo cuentas y piedras sobre una mesa de trabajo"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="par object-cover object-center"
          />
        </div>
      </div>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Paola                                                                  */
/* -------------------------------------------------------------------------- */

function Founder() {
  return (
    <DkSection id="paola" dataChakra={2} dataChakraNombre="Fundadora">
      <DkContainer className="grid items-center gap-[clamp(36px,7vw,110px)] lg:grid-cols-[minmax(0,.8fr)_1fr]">
        <div data-dk="tarjeta" className="tilt relative mx-auto w-full max-w-[440px]">
          <div data-dk="foto" className="overflow-hidden rounded-[999px_999px_28px_28px] bg-dk-arena">
            <Image
              src={DK_IMAGES.paola}
              alt="Paola Hernández, fundadora de Dharma Kadabra"
              width={550}
              height={685}
              className="h-auto w-full object-cover"
              priority={false}
            />
          </div>
          <div data-dk="aparece tarjeta" className="absolute -bottom-6 right-0 rounded-[22px] bg-dk-crema px-[22px] py-4 shadow-[0_20px_40px_-20px_rgba(70,48,24,.45)]">
            <small className="block text-[9px] font-semibold uppercase tracking-[.2em] text-dk-humo">
              Fundadora
            </small>
            <span className="font-serif text-[19px] leading-snug text-dk-cafe">Paola Hernández</span>
            <i className="block not-italic text-[13px] text-dk-oro-tinta">Guía espiritual</i>
          </div>
        </div>

        <div>
          <Kicker dataDk="aparece">Quién te acompaña</Kicker>
          <SectionTitle dataDk="titulo">
            Detrás de Dharma Kadabra hay una<em className="italic text-dk-oro-tinta"> vocación.</em>
          </SectionTitle>
          <p data-dk="aparece" className="mt-2 font-serif text-[22px] italic leading-relaxed text-dk-oro-tinta">
            «Un puente entre la sabiduría antigua y tu vida de hoy.»
          </p>
          <p data-dk="aparece" className="mt-5 max-w-[62ch] text-[15px] leading-[1.75] text-dk-humo">
            Paola fundó este espacio después de años de acompañar procesos de sanación. Su trabajo
            combina lecturas, rituales y prácticas cotidianas para que cada persona encuentre su
            propia brújula, sin dogmas y sin prisas.
          </p>
          <div data-dk="aparece" className="mt-7 flex flex-wrap gap-3">
            <DkButtonLink href="/agenda" variant="gold" dataDk="iman">
              Reservar con Paola
            </DkButtonLink>
            <FadeToBlackLink href="/registros-akashicos" dataDk="iman">
              Conocer los rituales
            </FadeToBlackLink>
          </div>
          <p data-dk="aparece" className="mt-6 font-serif text-lg italic text-dk-oro-tinta">
            Con cariño, Paola.
          </p>
        </div>
      </DkContainer>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Rituales (eventos reales)                                              */
/* -------------------------------------------------------------------------- */

function Rituals() {
  return (
    <DkSection id="rituales" tone="arena" className="overflow-hidden" dataChakra={3} dataChakraNombre="Rituales">
      <DkContainer className="relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker dataDk="aparece">Calendario lunar · Encuentros conscientes</Kicker>
            <SectionTitle dataDk="titulo" accent="Rituales.">Próximos</SectionTitle>
            <p data-dk="aparece" className="mt-3 max-w-[46ch] text-sm leading-relaxed text-dk-humo">
              Muy pronto compartiremos nuevos encuentros y rituales. Mientras tanto, puedes apartar
              tu sesión individual cuando quieras.
            </p>
          </div>
          <DkButtonLink href="/agenda" variant="glass" dataDk="iman">
            Ver calendario →
          </DkButtonLink>
        </div>

        {/* Cielo de los próximos meses: cuatro fases calculadas (Meeus), en hora
            de Tijuana y marcadas como estimadas. No son rituales agendados. */}
        <CicloLunar />
      </DkContainer>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Servicios                                                              */
/* -------------------------------------------------------------------------- */

function Services() {
  return (
    <DkSection
      id="servicios"
      dataChakra={4}
      dataChakraNombre="Lecturas"
      className="bg-[linear-gradient(170deg,#f6eee0,#dfcfb8)]"
    >
      <DkContainer>
        <SectionHead
          kicker="Encuentros para tu camino"
          title="Sabiduría para"
          accent="escucharte."
          lead="Dos caminos de encuentro para escuchar tu intuición y recibir guía en el momento presente."
        />

        <div className="grid gap-7 md:grid-cols-2">
          {services.map((service, index) => (
            <article
              key={service.id}
              data-dk="aparece tarjeta"
              className="tilt flex flex-col items-center rounded-[200px_200px_30px_30px] bg-[linear-gradient(180deg,rgba(255,253,248,.9),rgba(255,250,240,.45))] px-[clamp(24px,3vw,44px)] pb-[clamp(24px,3vw,44px)] pt-[clamp(40px,6vw,72px)] text-center"
            >
              <DkSeal symbol={service.symbol} />
              <p className="mt-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta">
                {String(index + 1).padStart(2, "0")} · {service.duration} · {service.essence}
              </p>
              <h3 className="mt-2.5 font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight text-dk-oro-tinta">
                {service.name}
              </h3>
              <p className="mb-7 mt-4 max-w-[52ch] text-sm leading-relaxed text-dk-humo">
                {service.description}
              </p>
              <div className="mt-auto w-full border-t border-dk-linea pt-6">
                <div className="flex flex-wrap items-center justify-center gap-x-[18px] gap-y-3">
                  <b className="font-serif text-2xl font-normal text-dk-cafe">
                    ${new Intl.NumberFormat("es-MX").format(service.price)} MXN
                  </b>
                  <DkButtonLink href={`/agenda?servicio=${service.id}`} variant="glass" dataDk="iman">
                    Reserva tu sesión →
                  </DkButtonLink>
                </div>
                {/* Fase 2: cada tarjeta de lectura enlaza a su landing. */}
                <Link
                  href={lecturaHref(service.id)}
                  data-dk="iman"
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-full border border-dk-oro/45 px-5 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-dk-oro/12"
                >
                  Conocer la lectura →
                </Link>
              </div>
              <span className="sr-only">Símbolo de {service.name}: {SERVICE_SYMBOL_IMAGE[service.symbol] ? "sello" : "símbolo"}</span>
            </article>
          ))}
        </div>
      </DkContainer>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Equipo (datos reales de /api/collaborators)                            */
/* -------------------------------------------------------------------------- */

function Team() {
  // En el prototipo el equipo es estático. Aquí usamos el respaldo editorial
  // (mismo que `GET /api/collaborators` usa por nombre) para que la sección
  // muestre siempre retratos reales aunque la base de datos no esté disponible.
  const team = fallbackTeam.slice(0, 3);
  // La cuarta tarjeta sale de la landing propia: su foto, su rol y su ruta
  // viven en `lib/data/danilo-contreras.ts`, no en el equipo de `/equipo`.
  const tarjetas = [
    ...team.map((person) => ({
      id: person.id,
      nombre: person.name,
      rol: person.specialty,
      foto: avatarFor(person.name),
      ancho: 420,
      alto: 420,
      href: `/equipo/${person.id}`,
    })),
    {
      id: "danilo-contreras",
      nombre: danilo.nombre,
      rol: danilo.especialidad,
      foto: danilo.foto.src,
      ancho: danilo.foto.width,
      alto: danilo.foto.height,
      href: danilo.ruta,
    },
  ];

  return (
    <DkSection id="colaboradores" dataChakra={5} dataChakraNombre="Comunidad">
      <DkContainer>
        <SectionHead
          kicker="Nuestra comunidad"
          title="Personas que"
          accent="acompañan."
          lead="Un equipo diverso de profesionales, unidos por una vocación: ofrecerte un espacio cálido para crecer."
        />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {tarjetas.map((persona) => (
            <article
              key={persona.id}
              data-dk="aparece tarjeta"
              className="tilt flex rounded-[30px] px-3 py-5 text-center transition hover:bg-white/50"
            >
              {/* Fase 2: cada retrato lleva a su perfil público. */}
              <Link href={persona.href} className="group flex h-full w-full flex-col" data-dk="iman">
                <div data-dk="foto retrato" className="mx-auto mb-5 aspect-square w-[min(210px,100%)] rounded-full shadow-[0_26px_40px_-22px_rgba(70,48,24,.55)]">
                  <Image
                    src={persona.foto}
                    alt={`Retrato de ${persona.nombre}`}
                    width={persona.ancho}
                    height={persona.alto}
                    className="h-full w-full rounded-full object-cover transition duration-700 hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-[26px] leading-tight text-dk-oro-tinta">{persona.nombre}</h3>
                <p className="mt-1 text-[10px] uppercase tracking-[.2em] text-dk-humo">
                  {persona.rol}
                </p>
                {/* `mt-auto`: el botón queda a la misma altura aunque el rol ocupe dos líneas. */}
                <div className="mt-auto pt-4">
                  <span className="inline-flex min-h-[38px] items-center rounded-full border border-dk-oro/40 px-4 text-[10px] font-semibold uppercase tracking-[.18em] text-dk-oro-tinta transition group-hover:bg-dk-oro/12">
                    Ver su espacio
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/equipo"
            data-dk="iman"
            className="inline-flex min-h-[46px] items-center rounded-full border border-dk-oro/50 px-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-dk-oro/12"
          >
            Todo el equipo →
          </Link>
        </div>
      </DkContainer>
    </DkSection>
  );
}

/** Retrato del equipo: usa las fotos del set 2027 y cae al retrato histórico. */
function avatarFor(name: string): string {
  const key = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(" ")[0];
  const map: Record<string, string> = {
    lucia: DK_IMAGES.lucia,
    mateo: DK_IMAGES.mateo,
    isabel: DK_IMAGES.isabel,
    paola: DK_IMAGES.paola,
  };
  return map[key] ?? DK_IMAGES.paola;
}

/* -------------------------------------------------------------------------- */
/*  Colaboradores con landing propia                                          */
/* -------------------------------------------------------------------------- */

/** Sin margen superior: se lee como continuación del equipo. */
function Colaboradores() {
  return (
    <DkSection id="espacios" className="pt-0">
      <DkContainer>
        <h2 data-dk="aparece" className="font-serif text-[clamp(22px,2.8vw,32px)]">
          Colaboradores
        </h2>
        <article
          data-dk="aparece tarjeta"
          className="mt-6 grid overflow-hidden rounded-[28px] border border-dk-linea bg-white/60 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
        >
          {/* La foto es de cuerpo entero: se acerca para que se le vea la cara. */}
          <div className="relative aspect-square overflow-hidden md:aspect-auto md:min-h-[420px]">
            <Image
              {...danilo.foto}
              alt={danilo.foto.alt}
              sizes="(max-width: 767px) 170vw, 760px"
              className="absolute inset-0 h-full w-full origin-[54%_0] object-cover object-top [transform:scale(1.7)] md:[transform:scale(1.4)]"
            />
          </div>
          <div className="self-center p-[clamp(24px,4vw,60px)]">
            <h3 className="font-serif text-[clamp(30px,3.6vw,48px)] leading-[1.08] text-dk-oro-tinta">
              {danilo.nombre}
            </h3>
            <p className="mt-3 font-serif text-[clamp(17px,1.6vw,21px)] italic leading-snug text-dk-oro-tinta">
              {danilo.especialidad}
            </p>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-dk-humo">{danilo.entrada}</p>
            <DkButtonLink
              href={danilo.ruta}
              variant="gold"
              dataDk="iman"
              className="mt-7 focus-visible:outline-dk-oro-tinta!"
            >
              Ver su espacio<span className="sr-only"> de {danilo.nombre}</span>{" "}
              <span aria-hidden="true">→</span>
            </DkButtonLink>
          </div>
        </article>
      </DkContainer>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Pilares                                                                */
/* -------------------------------------------------------------------------- */

function Pillars() {
  return (
    <DkSection id="pilares" tone="arena" bleed className="overflow-visible">
      <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-2 lg:items-stretch">
        <div data-dk="foto" className="relative flex min-h-[520px] items-center overflow-hidden px-[clamp(20px,6vw,104px)] py-20">
          <Image
            src={DK_IMAGES[ATMOSPHERE.bosque]}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover [filter:contrast(1.1)_saturate(1.15)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(248,245,240,.94),rgba(248,245,240,.55))]"
          />
          <div className="relative max-w-[46ch]">
            <Kicker dataDk="aparece">Tu bienestar, nuestro propósito</Kicker>
            <SectionTitle dataDk="titulo">
              Un refugio para tu<em className="italic text-dk-oro-tinta"> bienestar.</em>
            </SectionTitle>
            <p data-dk="aparece" className="mt-4 text-[15px] leading-relaxed text-dk-humo">
              Tradición, herramientas y personas que te acompañan en cada paso.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 content-center gap-3.5 overflow-visible px-[clamp(20px,4vw,64px)] py-[60px]">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              data-dk="aparece tarjeta"
              className="tilt flex min-w-0 gap-[18px] rounded-[24px] bg-[rgba(255,253,249,.82)] p-6"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-dk-oro/16 p-[11px] text-dk-oro-tinta transition-transform duration-500 hover:rotate-180">
                <span className="[&_svg]:h-[22px] [&_svg]:w-[22px] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.5]">
                  {pillar.icon}
                </span>
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-[22px] leading-snug text-dk-cafe">{pillar.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-dk-humo">{pillar.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Beneficios                                                             */
/* -------------------------------------------------------------------------- */

function Benefits() {
  return (
    <DkSection id="beneficios">
      <DkContainer className="grid gap-[clamp(30px,6vw,90px)] lg:grid-cols-[1fr_1.15fr]">
        <div>
          <Kicker dataDk="aparece">Tu espacio, a tu manera</Kicker>
          <SectionTitle dataDk="titulo">
            Beneficios para acompañar<em className="italic text-dk-oro-tinta"> tu viaje.</em>
          </SectionTitle>
          <p data-dk="aparece" className="mt-5 max-w-[44ch] text-sm leading-relaxed text-dk-humo">
            Todo lo que necesitas para hacer de tu bienestar una práctica posible y amorosa, desde
            donde estés.
          </p>
        </div>

        <ol className="list-none">
          {BENEFITS.map((benefit, index) => (
            <li
              key={benefit.title}
              data-dk="aparece fila"
              className="grid grid-cols-[34px_1fr] items-center gap-x-3 border-t border-dk-linea px-2.5 py-6 transition hover:bg-[linear-gradient(90deg,rgba(197,155,95,.2),transparent)] hover:pl-6 sm:grid-cols-[44px_1fr_1.1fr]"
            >
              <i className="font-serif not-italic text-dk-oro-tinta">
                {String(index + 1).padStart(2, "0")}
              </i>
              <h3 className="font-serif text-[21px] leading-snug text-dk-cafe">{benefit.title}</h3>
              <p className="col-start-2 mt-1 text-[13px] text-dk-humo sm:col-start-3 sm:mt-0">
                {benefit.text}
              </p>
            </li>
          ))}
        </ol>
      </DkContainer>
    </DkSection>
  );
}

/* -------------------------------------------------------------------------- */
/*  10. Cierre                                                                */
/* -------------------------------------------------------------------------- */

function Closing() {
  return (
    <DkSection bleed dataChakra={6} dataChakraNombre="Reconectar">
      <div data-dk="foto" className="relative grid min-h-[560px] place-items-center overflow-hidden px-[clamp(20px,6vw,104px)] py-[clamp(72px,10vw,140px)] text-center">
        <Image
          src={DK_IMAGES[ATMOSPHERE.calma]}
          alt=""
          fill
          sizes="100vw"
          className="object-contain object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_50%,rgba(248,245,240,.9),rgba(248,245,240,.35))]"
        />
        <div className="relative max-w-2xl">
          <Kicker dataDk="aparece" align="center">Tu primer paso empieza aquí</Kicker>
          <SectionTitle dataDk="titulo">
            Regálate un momento para<em className="italic text-dk-oro-tinta"> reconectar.</em>
          </SectionTitle>
          <p data-dk="aparece" className="mx-auto mt-4 max-w-[44ch] text-sm leading-relaxed text-dk-humo">
            Descubre las herramientas y personas que pueden acompañar tu camino. Sin prisa, a tu
            ritmo.
          </p>
          <div data-dk="aparece" className="mt-7 flex flex-wrap justify-center gap-3">
            <DkButtonLink href="/agenda" variant="gold" dataDk="iman">
              Reservar mi primera sesión ↗
            </DkButtonLink>
            <DkButtonLink href="#rituales" variant="glass" dataDk="iman">
              Ver próximos rituales
            </DkButtonLink>
          </div>
        </div>
      </div>
    </DkSection>
  );
}
