"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import piezasJson from "@/data/piezas.json";

type PiezaGaleria = {
  id: string;
  tipo: string;
  nombre: string;
  descripcion: string;
  imagen: string;
  verificar_con_paola?: boolean;
};

type CSSVars = React.CSSProperties & { [key: `--${string}`]: string | number };

const PIEZAS = piezasJson as PiezaGaleria[];
const RUNAS_HERO = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";

const MATERIALES = [
  ["Ojo de tigre", "#d9a441", "#6b3f10", "Tradicionalmente ligado a la protección y la determinación."],
  ["Amatista", "#a77bd6", "#3d1f66", "Tradicionalmente ligada a la calma y la intuición."],
  ["Cuarzo rosa", "#f6cfd2", "#b9737c", "Tradicionalmente ligado al amor y la ternura."],
  ["Aventurina verde", "#59b58f", "#14513a", "Apertura y afecto, según la tradición."],
  ["Cuarzo blanco", "#ffffff", "#a9a8b8", "Tradicionalmente ligado a la claridad y la conexión."],
] as const;

const RUNAS = [
  ["Protección", "ᚦ", "Thurisaz", "Umbral y resguardo: poner un límite amoroso.", "#A83A2C"],
  ["Fuerza", "ᛏ", "Tiwaz", "Dirección y coraje para sostener tu camino.", "#D9622B"],
  ["Abundancia", "ᚠ", "Fehu", "Lo que fluye y se comparte: tiempo, energía y recursos.", "#E3B23C"],
  ["Amor", "ᚷ", "Gebo", "Dar y recibir en equilibrio; vínculos que nutren.", "#2F8F6B"],
  ["Claridad", "ᚨ", "Ansuz", "El mensaje que ya llevas dentro, dicho con nitidez.", "#2F54A8"],
  ["Calma", "ᛚ", "Laguz", "Agua e intuición: soltar y fluir sin prisa.", "#6B3FA0"],
  ["Nuevo comienzo", "ᛒ", "Berkano", "Brote y renovación: empezar de nuevo con ternura.", "#E8E4F0"],
] as const;

const PIEDRAS_HERO = [
  { simbolo: "ᛞ", lado: "left" as const, posicion: 7, tamano: 9, base: 15, demora: "0s" },
  { simbolo: "ᚨ", lado: "left" as const, posicion: 16, tamano: 6, base: 7, demora: "-3s" },
  { simbolo: "ᚲ", lado: "left" as const, posicion: 2, tamano: 5, base: 5, demora: "-5s" },
  { simbolo: "ᛚ", lado: "right" as const, posicion: 6, tamano: 10, base: 13, demora: "-1s" },
  { simbolo: "ᛟ", lado: "right" as const, posicion: 17, tamano: 6, base: 6, demora: "-4s" },
  { simbolo: "ᛗ", lado: "right" as const, posicion: 2, tamano: 5, base: 4, demora: "-2s" },
];

function RuneRing({
  count,
  radius,
  className,
}: {
  count: number;
  radius: string;
  className: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      <div className="rot">
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            style={{ transform: `rotate(${(index * 360) / count}deg) translateY(${radius})` }}
          >
            {RUNAS_HERO[index % RUNAS_HERO.length]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PaolaMemoriaLanding() {
  const rootRef = useRef<HTMLDivElement>(null);
  const chooseRuneRef = useRef<((index: number) => void) | null>(null);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);
  const suppressGalleryClickUntil = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryPaused, setGalleryPaused] = useState(false);
  const [activeRune, setActiveRune] = useState(0);
  const [materialIndex, setMaterialIndex] = useState(0);
  const [currentPiece, setCurrentPiece] = useState(0);

  const braceletBeads = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => {
        const angle = (index * 2 * Math.PI) / 24;
        return {
          left: `${Math.round(50 + 42 * Math.cos(angle))}%`,
          top: `${Math.round(50 + 42 * Math.sin(angle))}%`,
        };
      }),
    [],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const track = root.querySelector<HTMLElement>(".mh-track");
    const stage = root.querySelector<HTMLElement>(".mh-stage");
    const siteHeader = document.querySelector<HTMLElement>("header");
    const sky = root.querySelector<HTMLElement>(".mh-sky");
    const dust = root.querySelector<HTMLCanvasElement>(".mh-dust");
    const orbit = root.querySelector<HTMLElement>(".orbit");
    const bracelet = root.querySelector<HTMLElement>(".stage3");
    const flow = root.querySelector<HTMLElement>(".flow");
    const orbitNodes = Array.from(root.querySelectorAll<HTMLElement>(".os"));
    const braceletNode = root.querySelector<HTMLElement>(".br");
    const braceletBeadNodes = Array.from(braceletNode?.querySelectorAll<HTMLElement>(".bd") ?? []);
    const orbs = Array.from(root.querySelectorAll<HTMLElement>(".orb[data-sp]"));
    if (!track || !stage || !sky || !dust || !orbit || !bracelet || !flow || !braceletNode) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = media.matches;
    setReducedMotion(reduce);

    let heroVisible = false;
    let orbitVisible = false;
    let braceletVisible = false;
    let orbitAngle = 0;
    let targetAngle: number | null = null;
    let orbitAuto = !reduce;
    let orbitPointer: number | null = null;
    let braceletRotation = 0;
    let scrollRaf = 0;
    let orbitRaf = 0;
    let dustRaf = 0;
    let braceletRaf = 0;
    let resizeRaf = 0;
    let orbitResumeTimer: number | undefined;
    let particles: Array<{ x: number; y: number; r: number; v: number; p: number }> = [];
    const context = dust.getContext("2d");
    const measureSiteHeader = () => {
      if (!siteHeader) return;
      const headerBottom = Math.ceil(siteHeader.getBoundingClientRect().bottom);
      root.style.setProperty("--site-header-h", `${headerBottom}px`);
    };
    const headerResizeObserver = siteHeader ? new ResizeObserver(measureSiteHeader) : null;
    if (siteHeader) headerResizeObserver?.observe(siteHeader);
    measureSiteHeader();

    const stops = [
      [0, [92, 134, 190], [255, 184, 112]],
      [0.4, [58, 56, 124], [246, 134, 106]],
      [0.7, [16, 18, 54], [92, 70, 126]],
      [1, [6, 8, 28], [32, 36, 80]],
    ] as const;
    const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
    const smoothStep = (start: number, end: number, value: number) =>
      clamp01((value - start) / (end - start));
    const mix = (from: readonly number[], to: readonly number[], amount: number) =>
      from.map((value, index) => Math.round(value + (to[index] - value) * amount));

    const updateHero = () => {
      const rect = track.getBoundingClientRect();
      const headerHeight = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const progress = reduce
        ? 0.8
        : clamp01((headerHeight - rect.top) / (rect.height - stage.offsetHeight));
      let index = 0;
      while (index < stops.length - 2 && progress > stops[index + 1][0]) index += 1;
      const first = stops[index];
      const second = stops[index + 1];
      const interval = (progress - first[0]) / (second[0] - first[0]);
      sky.style.background = `linear-gradient(rgb(${mix(first[1], second[1], interval)}),rgb(${mix(first[2], second[2], interval)}) 38%)`;

      const eased = progress * progress * (3 - 2 * progress);
      const styles = track.style;
      styles.setProperty("--n", smoothStep(0.3, 0.75, progress).toFixed(3));
      styles.setProperty("--sun", (1 - smoothStep(0.22, 0.5, progress)).toFixed(3));
      styles.setProperty("--sy", `calc(var(--u)*${(30 + eased * 20).toFixed(2)})`);
      styles.setProperty("--moon", smoothStep(0.4, 0.8, progress).toFixed(3));
      styles.setProperty("--my", `calc(var(--u)*${(40 - smoothStep(0.35, 1, progress) * 21).toFixed(2)})`);
      styles.setProperty("--b", (1 - 0.45 * smoothStep(0.2, 0.8, progress)).toFixed(2));
      styles.setProperty("--e", reduce ? "0" : eased.toFixed(3));
    };

    const resizeDust = () => {
      dust.width = dust.clientWidth;
      dust.height = dust.clientHeight;
      particles = Array.from({ length: 70 }, () => ({
        x: Math.random() * dust.width,
        y: Math.random() * dust.height,
        r: Math.random() * 1.8 + 0.5,
        v: Math.random() * 0.35 + 0.1,
        p: Math.random() * 6,
      }));
    };

    const drawOrbit = () => {
      if (orbit.clientWidth === 0) return;
      const radius = Math.min(orbit.clientWidth * 0.36, 300);
      const verticalFactor = orbit.clientWidth <= 480 ? 0.8 : 0.26;
      let frontDepth = -9;
      let frontIndex = 0;
      orbitNodes.forEach((node, index) => {
        const theta = orbitAngle + (index * 2 * Math.PI) / RUNAS.length;
        const x = Math.sin(theta) * radius;
        const z = Math.cos(theta) * radius;
        const depth = (z + radius) / (2 * radius);
        node.style.transform = `translate3d(${x}px,${z * verticalFactor - 20}px,${z}px) scale(${0.6 + 0.5 * depth})`;
        node.style.opacity = String(0.4 + 0.6 * depth);
        node.style.zIndex = String(Math.round(depth * 100));
        if (z > frontDepth) {
          frontDepth = z;
          frontIndex = index;
        }
      });
      setActiveRune((previous) => (previous === frontIndex ? previous : frontIndex));
    };

    const animateOrbit = () => {
      orbitRaf = 0;
      if (!orbitVisible || reduce) return;
      if (orbitAuto) orbitAngle += 0.0035;
      if (targetAngle !== null) {
        let delta = (targetAngle - orbitAngle) % (2 * Math.PI);
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;
        orbitAngle += delta * 0.1;
        if (Math.abs(delta) < 0.002) targetAngle = null;
      }
      drawOrbit();
      orbitRaf = requestAnimationFrame(animateOrbit);
    };

    const startOrbit = () => {
      if (reduce) {
        drawOrbit();
        return;
      }
      if (orbitVisible && !orbitRaf) orbitRaf = requestAnimationFrame(animateOrbit);
    };

    const stopOrbit = () => {
      if (!orbitRaf) return;
      cancelAnimationFrame(orbitRaf);
      orbitRaf = 0;
    };

    const animateBracelet = () => {
      braceletRaf = 0;
      if (!braceletVisible || reduce) return;
      braceletRotation += 0.25;
      const angle = `${braceletRotation}deg`;
      braceletNode.style.setProperty("--rz", angle);
      braceletBeadNodes.forEach((bead) => bead.style.setProperty("--rz", angle));
      braceletRaf = requestAnimationFrame(animateBracelet);
    };

    const startBracelet = () => {
      if (reduce) {
        braceletNode.style.setProperty("--rz", "0deg");
        braceletBeadNodes.forEach((bead) => bead.style.setProperty("--rz", "0deg"));
        return;
      }
      if (braceletVisible && !braceletRaf) braceletRaf = requestAnimationFrame(animateBracelet);
    };

    const stopBracelet = () => {
      if (!braceletRaf) return;
      cancelAnimationFrame(braceletRaf);
      braceletRaf = 0;
    };

    const drawDust = (time: number) => {
      dustRaf = 0;
      if (!heroVisible || reduce || !context) return;
      context.clearRect(0, 0, dust.width, dust.height);
      const moon = Number.parseFloat(getComputedStyle(track).getPropertyValue("--moon")) || 0;
      particles.forEach((particle) => {
        particle.y -= particle.v;
        particle.x += Math.sin(time / 1800 + particle.p) * 0.3;
        if (particle.y < -5) {
          particle.y = dust.height + 5;
          particle.x = Math.random() * dust.width;
        }
        context.globalAlpha = (0.25 + 0.55 * moon) * (0.5 + 0.5 * Math.sin(time / 700 + particle.p));
        context.fillStyle = "#ffe2a6";
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, 6.3);
        context.fill();
      });
      dustRaf = requestAnimationFrame(drawDust);
    };

    const startDust = () => {
      if (!heroVisible || reduce || !context || dustRaf) return;
      dustRaf = requestAnimationFrame(drawDust);
    };

    const stopDust = () => {
      if (dustRaf) cancelAnimationFrame(dustRaf);
      dustRaf = 0;
      context?.clearRect(0, 0, dust.width, dust.height);
    };

    const updateParallax = () => {
      if (reduce) return;
      orbs.forEach((orbNode) => {
        const parent = orbNode.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const speed = Number.parseFloat(orbNode.dataset.sp || "0");
        orbNode.style.transform = `translateY(${((rect.top + rect.height / 2 - window.innerHeight / 2) * speed).toFixed(1)}px)`;
      });
    };

    const updateScrollEffects = () => {
      scrollRaf = 0;
      updateHero();
      updateParallax();
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollEffects);
    };

    const onResize = () => {
      measureSiteHeader();
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resizeDust();
        updateHero();
        drawOrbit();
        updateParallax();
      });
    };

    const tiltNodes = Array.from(root.querySelectorAll<HTMLElement>("[data-tilt]"));
    const tiltHandlers = tiltNodes.map((node) => {
      const move = (event: PointerEvent) => {
        if (reduce) return;
        const rect = node.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        node.style.setProperty("--ry", `${(x * 14).toFixed(1)}deg`);
        node.style.setProperty("--rx", `${(-y * 12).toFixed(1)}deg`);
      };
      const leave = () => {
        node.style.setProperty("--ry", "0deg");
        node.style.setProperty("--rx", "0deg");
      };
      node.addEventListener("pointermove", move);
      node.addEventListener("pointerleave", leave);
      return () => {
        node.removeEventListener("pointermove", move);
        node.removeEventListener("pointerleave", leave);
      };
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    root.querySelectorAll<HTMLElement>(".rv").forEach((node) => revealObserver.observe(node));

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const visible = entry.isIntersecting;
          entry.target.classList.toggle("is-visible", visible);
          if (entry.target === track) {
            heroVisible = visible;
            if (visible) startDust();
            else stopDust();
          }
          if (entry.target === orbit) {
            orbitVisible = visible;
            if (visible) startOrbit();
            else stopOrbit();
          }
          if (entry.target === bracelet) {
            braceletVisible = visible;
            if (visible) startBracelet();
            else stopBracelet();
          }
          if (entry.target === flow) setGalleryVisible(visible);
        });
      },
      { threshold: 0.01 },
    );

    visibilityObserver.observe(track);
    visibilityObserver.observe(orbit);
    visibilityObserver.observe(bracelet);
    visibilityObserver.observe(flow);
    root.querySelectorAll<HTMLElement>(".s").forEach((section) => visibilityObserver.observe(section));

    const onMotionChange = () => {
      reduce = media.matches;
      setReducedMotion(reduce);
      updateHero();
      if (reduce) {
        stopOrbit();
        stopBracelet();
        stopDust();
        orbitAuto = false;
        drawOrbit();
        braceletNode.style.setProperty("--rz", "0deg");
        braceletBeadNodes.forEach((bead) => bead.style.setProperty("--rz", "0deg"));
      } else {
        orbitAuto = true;
        startOrbit();
        startBracelet();
        startDust();
      }
      updateParallax();
    };

    const onOrbitDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      orbitPointer = event.clientX;
      const captureTarget = event.target instanceof HTMLElement ? event.target : orbit;
      captureTarget.setPointerCapture(event.pointerId);
      orbitAuto = false;
      targetAngle = null;
      if (orbitResumeTimer) window.clearTimeout(orbitResumeTimer);
    };
    const onOrbitMove = (event: PointerEvent) => {
      if (orbitPointer === null) return;
      orbitAngle += (event.clientX - orbitPointer) * 0.008;
      orbitPointer = event.clientX;
      if (reduce) drawOrbit();
    };
    const onOrbitUp = () => {
      if (orbitPointer === null) return;
      orbitPointer = null;
      if (reduce) return;
      orbitResumeTimer = window.setTimeout(() => {
        orbitAuto = true;
        startOrbit();
      }, 2500);
    };

    const chooseRune = (index: number) => {
      orbitAuto = false;
      targetAngle = (-index * 2 * Math.PI) / RUNAS.length;
      if (reduce) {
        orbitAngle = targetAngle;
        targetAngle = null;
        drawOrbit();
      } else {
        startOrbit();
      }
    };
    chooseRuneRef.current = chooseRune;

    track.classList.add("is-visible");
    resizeDust();
    updateHero();
    drawOrbit();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    orbit.addEventListener("pointerdown", onOrbitDown);
    orbit.addEventListener("pointermove", onOrbitMove);
    orbit.addEventListener("pointerup", onOrbitUp);
    orbit.addEventListener("pointercancel", onOrbitUp);
    media.addEventListener("change", onMotionChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      orbit.removeEventListener("pointerdown", onOrbitDown);
      orbit.removeEventListener("pointermove", onOrbitMove);
      orbit.removeEventListener("pointerup", onOrbitUp);
      orbit.removeEventListener("pointercancel", onOrbitUp);
      media.removeEventListener("change", onMotionChange);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      stopDust();
      stopOrbit();
      stopBracelet();
      if (orbitResumeTimer) window.clearTimeout(orbitResumeTimer);
      headerResizeObserver?.disconnect();
      chooseRuneRef.current = null;
      revealObserver.disconnect();
      visibilityObserver.disconnect();
      tiltHandlers.forEach((cleanup) => cleanup());
    };
  }, []);

  useEffect(() => {
    if (!galleryVisible || galleryPaused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setCurrentPiece((index) => (index + 1) % PIEZAS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [galleryVisible, galleryPaused, reducedMotion]);

  const interactWithGallery = () => setGalleryPaused(true);
  const goToPiece = (offset: number) => {
    setGalleryPaused(true);
    setCurrentPiece((index) => (index + offset + PIEZAS.length) % PIEZAS.length);
  };

  const onGalleryPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart.current = event.clientX;
    dragged.current = false;
    const captureTarget = event.target instanceof HTMLElement ? event.target : event.currentTarget;
    captureTarget.setPointerCapture(event.pointerId);
    setGalleryPaused(true);
  };

  const onGalleryPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    if (Math.abs(event.clientX - dragStart.current) > 5) dragged.current = true;
  };

  const onGalleryPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (start === null) return;
    const delta = event.clientX - start;
    if (Math.abs(delta) > 45) {
      dragged.current = true;
      suppressGalleryClickUntil.current = Date.now() + 500;
      goToPiece(delta < 0 ? 1 : -1);
    } else {
      dragged.current = false;
    }
  };

  const onGalleryPointerCancel = () => {
    dragStart.current = null;
    dragged.current = false;
  };

  const onGalleryKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToPiece(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPiece(-1);
    }
  };

  return (
    <div className="paola-home" ref={rootRef}>
      <section className="mh-track" aria-label="La memoria del alma">
        <div className="mh-stage">
          <div className="mh-sky" aria-hidden="true" />
          <div className="mh-sun" aria-hidden="true" />
          <div className="mh-moon" aria-hidden="true" />
          <div className="mh-plate" aria-label="Mujer de blanco caminando por una playa de agua turquesa">
            <Image
              src="/media/mh-dorada.webp"
              alt="Mujer de blanco caminando por una playa de agua turquesa"
              fill
              sizes="100vw"
              priority
              fetchPriority="high"
              decoding="async"
            />
            <Image
              className="mh-n"
              src="/media/mh-noche.webp"
              alt=""
              fill
              sizes="100vw"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="mh-halo" aria-hidden="true" />
          <div className="mh-rays" aria-hidden="true" />
          <RuneRing count={18} radius="calc(var(--u)*-29)" className="mh-ring" />
          <canvas className="mh-dust" aria-hidden="true" />
          <div className="mh-shade" aria-hidden="true" />
          <div className="mh-stones" aria-hidden="true">
            {PIEDRAS_HERO.map((stone, index) => (
              <i
                key={index}
                style={
                  {
                    "--s": stone.tamano,
                    "--d": stone.demora,
                    "--bt": stone.base,
                    [stone.lado]: `${stone.posicion}%`,
                  } as CSSVars
                }
              >
                {stone.simbolo}
              </i>
            ))}
          </div>
          <div className="mh-grain" aria-hidden="true" />
          <div className="mh-copy">
            <p className="mh-k">PAOLA HERNÁNDEZ · FUNDADORA DE DHARMA KADABRA</p>
            <h1>
              La memoria
              <br />
              <span>del alma</span>
            </h1>
            <p className="mh-p">
              Todo lo que tu alma ha vivido y aprendido habita en una memoria sutil. Abrimos ese espacio para escuchar sus respuestas, traer luz a tus encrucijadas y reconectar con tu verdad interior.
            </p>
            <div className="mh-cta">
              <a className="mh-b1" href="#reservar">Reservar mi lectura →</a>
              <a className="mh-b2" href="#intro">Conocer la tradición ↓</a>
            </div>
            <a className="mh-link" href="/#rituales">Ver próximos rituales →</a>
            <p className="mh-chips">
              <span>RUNAS</span>
              <span>PULSERAS Y COLLARES</span>
              <span>LIMPIEZA Y CANALIZACIÓN</span>
            </p>
          </div>
        </div>
      </section>

      <section className="s who" id="intro">
        <i className="orb" data-sp=".12" style={{ "--d": "92px", "--c": "#2F8F6B", left: "3%", top: "10%" } as CSSVars} aria-hidden="true" />
        <i className="orb" data-sp="-.1" style={{ "--d": "54px", "--c": "#E3B23C", right: "6%", top: "18%" } as CSSVars} aria-hidden="true" />
        <i className="orb" data-sp=".18" style={{ "--d": "70px", "--c": "#6B3FA0", right: "3%", bottom: "8%" } as CSSVars} aria-hidden="true" />
        <div className="wrap grid">
          <div className="portrait rv">
            <RuneRing count={20} radius="-190px" className="pring" />
            <div className="tilt" data-tilt>
              <div className="arch">
                <Image
                  src="/media/paola-retrato.webp"
                  alt="Paola Hernández caminando por la orilla del mar"
                  width={440}
                  height={685}
                  sizes="(max-width: 860px) 80vw, 400px"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="tag">
                <small>FUNDADORA</small>
                <b>Paola Hernández</b>
                <span>Guía espiritual</span>
              </div>
            </div>
          </div>
          <div className="rv" style={{ "--rd": ".15s" } as CSSVars}>
            <p className="k">Quién te acompaña</p>
            <h2>Detrás de Dharma Kadabra hay <em>una vocación.</em></h2>
            <blockquote>«Un puente entre la sabiduría antigua y tu vida de hoy.»</blockquote>
            <p className="lead">
              Paola fundó este espacio después de años de acompañar procesos de sanación. Su trabajo combina lecturas, rituales y prácticas cotidianas para que cada persona encuentre su propia brújula, sin dogmas y sin prisas.
            </p>
            <ul className="chips">
              <li>Creación de runas</li>
              <li>Pulseras y collares</li>
              <li>Limpieza energética</li>
              <li>Canalización</li>
            </ul>
            <div className="cta">
              <a className="btn b1" href="#reservar">Reservar con Paola</a>
              <a className="btn b2" href="/#rituales">Conocer los rituales</a>
            </div>
            <p className="sign">Con cariño, Paola.</p>
          </div>
        </div>
      </section>

      <section className="s caminos" id="rituales">
        <i className="orb" data-sp="-.14" style={{ "--d": "60px", "--c": "#D9622B", left: "48%", top: "6%" } as CSSVars} aria-hidden="true" />
        <i className="orb" data-sp=".1" style={{ "--d": "84px", "--c": "#2F54A8", left: "2%", bottom: "12%" } as CSSVars} aria-hidden="true" />
        <div className="wrap">
          <div className="hd rv">
            <div>
              <p className="k">Lo que Paola crea y acompaña</p>
              <h2>Tres caminos, <em>una misma raíz.</em></h2>
            </div>
            <p className="lead" style={{ maxWidth: "24rem" }}>
              Piezas hechas a mano y encuentros para escuchar tu intuición. Cada uno nace de la misma pregunta: ¿qué necesita tu alma hoy?
            </p>
          </div>
          <div className="cards">
            <article className="card rv" data-tilt>
              <div className="ob"><div className="rs" aria-hidden="true">ᚠ</div></div>
              <h3>Creación de runas</h3>
              <p>Piedras grabadas con el símbolo que tu momento pide. Cada una se elige con intención y se arma en el taller, una por una.</p>
              <a className="btn b2" href="/tienda">Consultar las runas</a>
            </article>
            <article className="card rv" data-tilt style={{ "--rd": ".12s" } as CSSVars}>
              <div className="ob">
                <Image
                  className="med"
                  src="/media/piezas/p-12.webp"
                  alt="Collar de cuentas de colores con punta de cristal"
                  width={150}
                  height={150}
                  sizes="150px"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <h3>Pulseras y collares</h3>
              <p>Piezas únicas, hechas a mano con piedras naturales y metales elegidos con cuidado. Un amuleto, no un adorno.</p>
              <a className="btn b2" href="#coleccion">Ver la colección</a>
            </article>
            <article className="card rv" data-tilt style={{ "--rd": ".24s" } as CSSVars}>
              <div className="ob">
                <div className="rp mini" aria-hidden="true">
                  <i style={{ "--d": "0s" } as CSSVars} />
                  <i style={{ "--d": "1.5s" } as CSSVars} />
                  <i style={{ "--d": "3s" } as CSSVars} />
                </div>
              </div>
              <h3>Limpieza y canalización</h3>
              <p>Espacios para soltar lo que pesa y escuchar lo que viene, con lecturas de Registros Akáshicos y de Runas.</p>
              <p className="pr">Akáshicos · 60 min · $1,600 MXN<br />Runas · 60 min · $1,200 MXN</p>
              <a className="btn b1" href="#reservar">Reservar sesión</a>
            </article>
          </div>
        </div>
      </section>

      <section className="s dk" id="runas">
        <div className="wrap">
          <p className="k rv">01 · Runas</p>
          <h2 className="rv">Deja que tu runa <em>te elija.</em></h2>
          <p className="lead rv" style={{ margin: "1rem auto 0" }}>
            Primero, en silencio: ¿qué necesitas hoy? Arrastra el círculo o toca una piedra.
          </p>
          <div className="orbit rv" aria-label="Órbita interactiva de runas">
            {RUNAS.map((runa, index) => (
              <button
                key={runa[2]}
                className="os"
                type="button"
                style={{ "--c": runa[4] } as CSSVars}
                aria-label={`${runa[0]} · ${runa[2]}`}
                aria-pressed={activeRune === index}
                onClick={() => chooseRuneRef.current?.(index)}
              >
                {runa[1]}
              </button>
            ))}
          </div>
          <div className="info" aria-live="polite" aria-atomic="true">
            <small>{RUNAS[activeRune][0].toUpperCase()} · {RUNAS[activeRune][2].toUpperCase()}</small>
            <b>{RUNAS[activeRune][1]} {RUNAS[activeRune][2]}</b>
            <p>Tradicionalmente, esta runa se relaciona con: {RUNAS[activeRune][3]}</p>
          </div>
          <div className="cta" style={{ justifyContent: "center" }}>
            <a className="btn b1" href="/tienda">Consultar las runas</a>
          </div>
        </div>
      </section>

      <section className="s col" id="coleccion">
        <i className="orb" data-sp=".12" style={{ "--d": "70px", "--c": "#2F54A8", left: "4%", top: "8%" } as CSSVars} aria-hidden="true" />
        <i className="orb" data-sp="-.12" style={{ "--d": "56px", "--c": "#D9622B", right: "5%", bottom: "10%" } as CSSVars} aria-hidden="true" />
        <div className="wrap">
          <p className="k rv" style={{ justifyContent: "center" }}>La colección</p>
          <h2 className="rv">Piezas <em>hechas a mano,</em> una por una.</h2>
          <p className="lead rv" style={{ margin: "1rem auto 0" }}>
            Pulseras, collares y malas de piedras naturales, armadas con intención. Desliza para recorrerlas.
          </p>
          <div
            className="flow rv"
            tabIndex={0}
            role="region"
            aria-label="Galería de piezas"
            aria-roledescription="carrusel"
            onPointerDown={onGalleryPointerDown}
            onPointerMove={onGalleryPointerMove}
            onPointerUp={onGalleryPointerUp}
            onPointerCancel={onGalleryPointerCancel}
            onKeyDown={onGalleryKeyDown}
            onFocus={interactWithGallery}
          >
            {PIEZAS.map((piece, index) => {
              const distance = ((index - currentPiece + PIEZAS.length + PIEZAS.length / 2) % PIEZAS.length) - PIEZAS.length / 2;
              const absDistance = Math.abs(distance);
              const hidden = absDistance > 2.6;
              return (
                <button
                  key={piece.id}
                  className="pc"
                  type="button"
                  aria-label={`Mostrar ${piece.tipo.toLowerCase()}: ${piece.nombre}`}
                  aria-pressed={index === currentPiece}
                  aria-hidden={hidden}
                  tabIndex={hidden ? -1 : 0}
                  style={{
                    transform: `translateX(${distance * 58}%) translateZ(${-absDistance * 180}px) rotateY(${-distance * 34}deg) scale(${1 - absDistance * 0.04})`,
                    opacity: hidden ? 0 : 1 - absDistance * 0.18,
                    zIndex: 100 - Math.round(absDistance * 10),
                    pointerEvents: hidden ? "none" : "auto",
                  }}
                  onClick={() => {
                    if (dragged.current || Date.now() < suppressGalleryClickUntil.current) {
                      dragged.current = false;
                      return;
                    }
                    setGalleryPaused(true);
                    setCurrentPiece(index);
                  }}
                >
                  <Image
                    src={piece.imagen}
                    alt={`${piece.nombre}. ${piece.descripcion}`}
                    fill
                    sizes="(max-width: 520px) 58vw, 300px"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              );
            })}
          </div>
          <div className="fnav">
            <button type="button" aria-label="Pieza anterior" onClick={() => goToPiece(-1)}>‹</button>
            <span aria-live="polite">{String(currentPiece + 1).padStart(2, "0")} / {String(PIEZAS.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Pieza siguiente" onClick={() => goToPiece(1)}>›</button>
          </div>
          <div className="pcap" aria-live="polite" aria-atomic="true">
            <small>{PIEZAS[currentPiece].tipo} · pieza única</small>
            <b>{PIEZAS[currentPiece].nombre}</b>
            <p>{PIEZAS[currentPiece].descripcion}</p>
            <a className="btn b1" href={`/tienda?pieza=${encodeURIComponent(PIEZAS[currentPiece].id)}`}>
              Consultar esta pieza
            </a>
          </div>
        </div>
      </section>

      <section className="s mk" id="pulsera">
        <i className="orb" data-sp=".12" style={{ "--d": "64px", "--c": "#E3B23C", right: "4%", top: "8%" } as CSSVars} aria-hidden="true" />
        <div className="wrap two">
          <div className="rv">
            <p className="k">Diseño personalizado</p>
            <h2>Lo diseñamos <em>a tu medida.</em></h2>
            <p className="lead">
              Si ninguna pieza te llamó, quizá la tuya todavía no existe. Cuéntanos tu intención y la creamos contigo. Elige una piedra y mírala girar.
            </p>
            <div className="chp" style={{ marginTop: "1.4rem" }}>
              {MATERIALES.map((material, index) => (
                <button
                  key={material[0]}
                  type="button"
                  className={materialIndex === index ? "on" : ""}
                  aria-pressed={materialIndex === index}
                  onClick={() => setMaterialIndex(index)}
                >
                  {material[0]}
                </button>
              ))}
            </div>
            <p className="cap">{MATERIALES[materialIndex][3]}</p>
            <div className="cta"><a className="btn b1" href="/tienda#personalizado">Diseñar la mía</a></div>
          </div>
          <div className="stage3 rv" style={{ "--rd": ".15s" } as CSSVars}>
            <div className="sh" aria-hidden="true" />
            <div className="br" aria-label={`Pulsera de diseño con ${MATERIALES[materialIndex][0]}`}>
              {braceletBeads.map((position, index) => (
                <i
                  key={index}
                  className="bd"
                  style={{
                    ...position,
                    "--w": "9.5%",
                    "--c1": MATERIALES[materialIndex][1],
                    "--c2": MATERIALES[materialIndex][2],
                  } as CSSVars}
                  aria-hidden="true"
                />
              ))}
              <i className="bd charm" aria-hidden="true">ᚠ</i>
            </div>
          </div>
        </div>
      </section>

      <section className="s cl" id="limpieza">
        <div className="wrap two">
          <div className="rp" aria-hidden="true">
            <i style={{ "--d": "0s" } as CSSVars} />
            <i style={{ "--d": "1.1s" } as CSSVars} />
            <i style={{ "--d": "2.2s" } as CSSVars} />
            <i style={{ "--d": "3.3s" } as CSSVars} />
          </div>
          <div className="rv" style={{ "--rd": ".15s" } as CSSVars}>
            <p className="k">Limpieza y canalización</p>
            <h2>Soltar, escuchar, <em>volver a ti.</em></h2>
            <ul className="steps">
              <li><b>01</b><span><strong>Limpiar.</strong> Un momento de pausa para soltar lo que ya no necesitas cargar.</span></li>
              <li><b>02</b><span><strong>Canalizar.</strong> Abrimos el registro o las runas para escuchar lo que tu intuición ya sabe.</span></li>
              <li><b>03</b><span><strong>Integrar.</strong> Te llevas lo escuchado para vivirlo a tu ritmo, sin prisas.</span></li>
            </ul>
            <p className="lead legal">
              Un espacio de acompañamiento y reflexión. No sustituye el consejo médico, psicológico o legal, ni decide por ti.
            </p>
          </div>
        </div>
      </section>

      <section className="s fin" id="reservar">
        <div className="mn" aria-hidden="true" />
        <p className="k">Tu primer paso empieza aquí</p>
        <h2>Que este 2027 empiece <em>escuchándote.</em></h2>
        <div className="cta">
          <a className="btn b1" href="#reservar">Reservar mi lectura →</a>
          <a className="btn b2" href="/tienda">Visitar la tienda</a>
        </div>
        <small>60 MIN · $1,600 MXN · RESERVA CON ANTICIPO DEL 20 %</small>
      </section>
    </div>
  );
}
