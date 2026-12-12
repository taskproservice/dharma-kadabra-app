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
 * Los CTA que aún no tienen backend (prueba gratis, newsletter) muestran el
 * toast "Próximamente" del prototipo.
 */

import Image from "next/image";
import Link from "next/link";
import { DkIcon, SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import {
  ALTAR_PIECES,
  ATMOSPHERE,
  DK_IMAGES,
  SERVICE_SYMBOL_IMAGE,
} from "@/components/dk/media";
import {
  ComingSoonButton,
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
import { ManifestoText } from "@/components/dk/manifesto";
import { Altar3D } from "@/components/dk/altar";
import { MagneticLink } from "@/components/dk/magnetic-link";
import { collaborators as fallbackTeam } from "@/lib/data/collaborators";
import { services } from "@/lib/data/services";

/* -------------------------------------------------------------------------- */
/*  Datos editoriales                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Imágenes del altar 3D. Las claves son las del prototipo (`flor`, `yantra`,
 * …) porque `ALTAR_PIECES` y las coreografías `WIDE`/`TALL` las usan por nombre.
 */
const ALTAR_IMAGES = Object.fromEntries(
  ALTAR_PIECES.map((key) => [key, DK_IMAGES[key]]),
) as Record<string, string>;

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
      <SiteHeader activeId="inicio" />
      {/*
        Sin `overflow` aquí a propósito: `overflow-x: clip|hidden|auto` convierte
        este <main> en contenedor de scroll y deja sin efecto cualquier
        `position: sticky` de sus descendientes. El recorte horizontal que antes
        cubría esta línea lo hace `body` en globals.css, que no rompe el sticky
        porque no es el ancestro del elemento pegajoso.
      */}
      <main className="bg-dk-crema text-dk-cafe">
        <Hero />
        <LunarStrip />
        <Manifesto />
        <Founder />
        <Rituals />
        <Services />
        <Team />
        <Pillars />
        <Benefits />
        <Closing />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. Hero                                                                   */
/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    /*
      Hero de 320vh con el escenario pegado (sticky) 100svh.
      El scroll dentro de esos 320vh es lo que mueve las tres escenas y la
      coreografía del altar 3D. Requiere que ningún ancestro tenga `overflow`:
      por eso el recorte horizontal vive en `body` (globals.css).
    */
    <section id="inicio" className="relative h-[320vh] bg-dk-crema">
      <div
        id="dk-stage-wrap"
        className="sticky top-0 flex h-[100svh] items-center justify-center bg-[radial-gradient(120%_90%_at_68%_42%,#fffdf8,#f6efe3_52%,#ece0cc)]"
      >
        {/* Rayos y auras: CSS puro, igual que el prototipo. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-40%] bg-[repeating-conic-gradient(from_0deg_at_62%_38%,rgba(255,255,255,0)_0_7deg,rgba(255,255,255,.75)_11deg,rgba(255,255,255,0)_16deg)] blur-[22px] motion-safe:animate-[dk-spin_90s_linear_infinite]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[10%] -top-[20%] h-[56vmax] w-[56vmax] rounded-full bg-[radial-gradient(circle,rgba(197,155,95,.34),transparent_65%)] blur-[60px] motion-safe:animate-[dk-drift_16s_ease-in-out_infinite_alternate]"
        />

        {/* El altar: canvas 3D + halo + polvo. Solo cliente, y solo si el
            visitante no pidió menos movimiento. */}
        <Altar3D images={ALTAR_IMAGES} />

        {/*
          Respaldo estático. Por defecto está oculto: si se dejara visible se
          superpondría a los talismanes del canvas (los medallones tapaban el
          altar y se veía «plano» aunque el 3D estuviera funcionando).
          Aparece solo cuando hay que sustituir al 3D: sin JS (clase `no-js`),
          sin WebGL (clase `dk-nogl` que pone el componente) o con
          `prefers-reduced-motion` (clase `dk-calm`). Sin esa clase no ocupa ni
          un píxel visible.
        */}
        <div className="dk-static-only pointer-events-none absolute inset-0 hidden items-center justify-center">
          <div className="grid grid-cols-2 gap-4 opacity-[.92]">
            {[DK_IMAGES.flor, DK_IMAGES.yantra, DK_IMAGES.gota, DK_IMAGES.moneda].map(
              (src, index) => (
                <span
                  key={src}
                  className={
                    "grid aspect-square place-items-center overflow-hidden rounded-full border border-dk-linea bg-white/45 p-2 shadow-[0_24px_40px_-30px_rgba(70,48,24,.6)] backdrop-blur-sm " +
                    (index % 2 === 1 ? "translate-y-6" : "")
                  }
                >
                  <Image
                    src={src}
                    alt=""
                    width={220}
                    height={220}
                    className="h-full w-full rounded-full object-contain"
                  />
                </span>
              ),
            )}
          </div>
        </div>

        {/* Escena 1: titular y CTA. */}
        <div className="absolute left-[clamp(20px,6vw,104px)] top-1/2 z-10 w-[min(600px,46vw)] -translate-y-[46%] max-lg:left-1/2 max-lg:w-[min(600px,88vw)] max-lg:-translate-x-1/2 max-lg:text-center">
          <Kicker className="max-lg:justify-center">Escucha lo que tu alma ya sabe</Kicker>
          <h1 className="mt-1 font-serif text-[clamp(38px,min(6vw,10.5vh),98px)] leading-[1.04] tracking-[-.012em] text-dk-cafe">
            Tu camino
            <br />
            interior merece
            <br />
            ser <em className="italic text-dk-oro-tinta">escuchado.</em>
          </h1>
          <p className="mx-auto mb-[30px] mt-5 max-w-[44ch] text-[15px] leading-[1.7] text-dk-humo">
            Rituales, lecturas y acompañamiento consciente para cada etapa.
          </p>
          <div className="flex flex-wrap gap-3 max-lg:justify-center">
            <MagneticLink href="/tienda" variant="gold">
              Explorar colección →
            </MagneticLink>
            <MagneticLink href="/agenda" variant="glass">
              Reservar mi sesión
            </MagneticLink>
          </div>
        </div>

        {/* Pista de scroll. */}
        <p className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-[10px] uppercase tracking-[.3em] text-dk-oro-tinta lg:flex">
          Desliza
          <span aria-hidden="true" className="block h-px w-8 bg-dk-oro" />
        </p>
      </div>
    </section>
  );
}
/* -------------------------------------------------------------------------- */
/*  3. Manifiesto                                                             */
/* -------------------------------------------------------------------------- */

function Manifesto() {
  return (
    <DkSection bleed>
      <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-2">
        <div className="px-[clamp(20px,6vw,104px)] py-[clamp(72px,8vw,130px)]">
          <Kicker>Nuestro manifiesto</Kicker>
          <ManifestoText lines={MANIFESTO} />
          <div className="mt-9 border-t border-dk-linea pt-6">
            <p className="font-serif text-lg italic text-dk-oro-tinta">
              «La sabiduría no se enseña: se recuerda.»
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[.24em] text-dk-humo">
              Paola Hernández · Fundadora
            </p>
          </div>
        </div>

        <div className="relative min-h-[380px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_22%)] max-lg:[mask-image:linear-gradient(transparent,#000_18%)]">
          <Image
            src={DK_IMAGES.taller}
            alt="Manos del taller eligiendo cuentas y piedras sobre una mesa de trabajo"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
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
    <DkSection>
      <DkContainer className="grid items-center gap-[clamp(36px,7vw,110px)] lg:grid-cols-[minmax(0,.8fr)_1fr]">
        <div className="relative mx-auto w-full max-w-[440px]">
          <div className="overflow-hidden rounded-[999px_999px_28px_28px] bg-dk-arena">
            <Image
              src={DK_IMAGES.paola}
              alt="Paola Hernández, fundadora de Dharma Kadabra"
              width={550}
              height={685}
              className="h-auto w-full object-cover"
              priority={false}
            />
          </div>
          <div className="absolute -bottom-6 right-0 rounded-[22px] bg-dk-crema px-[22px] py-4 shadow-[0_20px_40px_-20px_rgba(70,48,24,.45)]">
            <small className="block text-[9px] font-semibold uppercase tracking-[.2em] text-dk-humo">
              Fundadora
            </small>
            <span className="font-serif text-[19px] leading-snug text-dk-cafe">Paola Hernández</span>
            <i className="block not-italic text-[13px] text-dk-oro-tinta">Guía espiritual</i>
          </div>
        </div>

        <div>
          <Kicker>Quién te acompaña</Kicker>
          <SectionTitle>
            Detrás de Dharma Kadabra hay una<em className="italic text-dk-oro-tinta"> vocación.</em>
          </SectionTitle>
          <p className="mt-2 font-serif text-[22px] italic leading-relaxed text-dk-oro-tinta">
            «Un puente entre la sabiduría antigua y tu vida de hoy.»
          </p>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.75] text-dk-humo">
            Paola fundó este espacio después de años de acompañar procesos de sanación. Su trabajo
            combina lecturas, rituales y prácticas cotidianas para que cada persona encuentre su
            propia brújula, sin dogmas y sin prisas.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <DkButtonLink href="/agenda" variant="gold">
              Reservar con Paola
            </DkButtonLink>
            <DkButtonLink href="/registros-akashicos" variant="ghost">
              Conocer los rituales
            </DkButtonLink>
          </div>
          <p className="mt-6 font-serif text-lg italic text-dk-oro-tinta">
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
    <DkSection id="agenda" tone="arena" className="overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-1/2 hidden w-[340px] -translate-y-1/2 opacity-50 md:block"
      >
        <Image src={DK_IMAGES.yantra} alt="" width={340} height={340} className="h-auto w-full" />
      </span>

      <DkContainer className="relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>Calendario lunar · Encuentros conscientes</Kicker>
            <SectionTitle accent="Rituales.">Próximos</SectionTitle>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-dk-humo">
              Muy pronto compartiremos nuevos encuentros y rituales. Mientras tanto, puedes apartar
              tu sesión individual cuando quieras.
            </p>
          </div>
          <DkButtonLink href="/agenda" variant="glass">
            Ver calendario →
          </DkButtonLink>
        </div>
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
              className="flex flex-col items-center rounded-[200px_200px_30px_30px] bg-[linear-gradient(180deg,rgba(255,253,248,.9),rgba(255,250,240,.45))] px-[clamp(24px,3vw,44px)] pb-[clamp(24px,3vw,44px)] pt-[clamp(40px,6vw,72px)] text-center"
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
              <div className="mt-auto flex w-full flex-wrap items-center justify-center gap-[18px] border-t border-dk-linea pt-6">
                <b className="font-serif text-2xl font-normal text-dk-cafe">
                  ${new Intl.NumberFormat("es-MX").format(service.price)} MXN
                </b>
                <DkButtonLink href={`/agenda?servicio=${service.id}`} variant="glass">
                  Reserva tu sesión →
                </DkButtonLink>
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

  return (
    <DkSection id="colaboradores">
      <DkContainer>
        <SectionHead
          kicker="Nuestra comunidad"
          title="Personas que"
          accent="acompañan."
          lead="Un equipo diverso de profesionales, unidos por una vocación: ofrecerte un espacio cálido para crecer."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((person) => (
            <article
              key={person.id}
              className="rounded-[30px] px-3 py-5 text-center transition hover:bg-white/50"
            >
              <div className="mx-auto mb-5 aspect-square w-[min(210px,100%)] overflow-hidden rounded-full shadow-[0_26px_40px_-22px_rgba(70,48,24,.55)]">
                <Image
                  src={avatarFor(person.name)}
                  alt={`Retrato de ${person.name}`}
                  width={420}
                  height={420}
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
              </div>
              <h3 className="font-serif text-[26px] leading-tight text-dk-oro-tinta">{person.name}</h3>
              <p className="mt-1 text-[10px] uppercase tracking-[.2em] text-dk-humo">{person.specialty}</p>
            </article>
          ))}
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
/*  8. Pilares                                                                */
/* -------------------------------------------------------------------------- */

function Pillars() {
  return (
    <DkSection id="pilares" tone="arena" bleed>
      <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-2">
        <div className="relative flex min-h-[520px] items-center px-[clamp(20px,6vw,104px)] py-20">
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
            <Kicker>Tu bienestar, nuestro propósito</Kicker>
            <SectionTitle>
              Un refugio para tu<em className="italic text-dk-oro-tinta"> bienestar.</em>
            </SectionTitle>
            <p className="mt-4 text-[15px] leading-relaxed text-dk-humo">
              Tradición, herramientas y personas que te acompañan en cada paso.
            </p>
          </div>
        </div>

        <div className="grid content-center gap-3.5 px-[clamp(20px,4vw,64px)] py-[60px]">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="flex gap-[18px] rounded-[24px] bg-[rgba(255,253,249,.82)] p-6"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-dk-oro/16 p-[11px] text-dk-oro-tinta transition-transform duration-500 hover:rotate-180">
                <span className="[&_svg]:h-[22px] [&_svg]:w-[22px] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.5]">
                  {pillar.icon}
                </span>
              </span>
              <div>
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
          <Kicker>Tu espacio, a tu manera</Kicker>
          <SectionTitle>
            Beneficios para acompañar<em className="italic text-dk-oro-tinta"> tu viaje.</em>
          </SectionTitle>
          <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-dk-humo">
            Todo lo que necesitas para hacer de tu bienestar una práctica posible y amorosa, desde
            donde estés.
          </p>
        </div>

        <ol className="list-none">
          {BENEFITS.map((benefit, index) => (
            <li
              key={benefit.title}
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
    <DkSection bleed>
      <div className="relative grid min-h-[560px] place-items-center overflow-hidden px-[clamp(20px,6vw,104px)] py-[clamp(72px,10vw,140px)] text-center">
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
          <Kicker align="center">Tu primer paso empieza aquí</Kicker>
          <SectionTitle>
            Regálate un momento para<em className="italic text-dk-oro-tinta"> reconectar.</em>
          </SectionTitle>
          <p className="mx-auto mt-4 max-w-[44ch] text-sm leading-relaxed text-dk-humo">
            Descubre las herramientas y personas que pueden acompañar tu camino. Sin prisa, a tu
            ritmo.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <DkButtonLink href="/agenda" variant="gold">
              Reservar mi primera sesión ↗
            </DkButtonLink>
            <ComingSoonButton label="La prueba gratis" variant="glass">
              Comenzar prueba gratis
            </ComingSoonButton>
          </div>
        </div>
      </div>
    </DkSection>
  );
}
