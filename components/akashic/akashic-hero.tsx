"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { akashicContent } from "../../data/akashic-content";
import { AkashicBookingCTA } from "./akashic-booking-cta";
import { Eyebrow } from "./akashic-shared";

type RGB = readonly [number, number, number];
type SkyStop = { at: number; top: RGB; bottom: RGB };

const SKY_STOPS: readonly SkyStop[] = [
  { at: 0, top: [92, 134, 190], bottom: [255, 184, 112] },
  { at: 0.4, top: [58, 56, 124], bottom: [246, 134, 106] },
  { at: 0.7, top: [16, 18, 54], bottom: [92, 70, 126] },
  { at: 1, top: [6, 8, 28], bottom: [32, 36, 80] },
];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => {
  const limited = clamp(value);
  return limited * limited * (3 - 2 * limited);
};

function asRgb(color: RGB) {
  return `rgb(${color.join(" ")})`;
}

function mixColor(from: RGB, to: RGB, amount: number) {
  const t = clamp(amount);
  return asRgb(from.map((channel, index) => Math.round(channel + (to[index] - channel) * t)) as unknown as RGB);
}

function skyAt(progress: number): { top: RGB; bottom: RGB } {
  const rightIndex = SKY_STOPS.findIndex((stop) => stop.at >= progress);
  if (rightIndex <= 0) return { top: SKY_STOPS[0].top, bottom: SKY_STOPS[0].bottom };
  const left = SKY_STOPS[rightIndex - 1];
  const right = SKY_STOPS[rightIndex];
  const amount = (progress - left.at) / (right.at - left.at);
  return {
    top: left.top.map((channel, index) => channel + (right.top[index] - channel) * amount) as unknown as RGB,
    bottom: left.bottom.map((channel, index) => channel + (right.bottom[index] - channel) * amount) as unknown as RGB,
  };
}

/** Escena full-bleed: el desplazamiento del track compone cielo, luz y luna. */
export function AkashicHero() {
  const hero = akashicContent.hero;
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const video = videoRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const paint = () => {
      frame = 0;
      const bounds = track.getBoundingClientRect();
      const scrollRange = Math.max(1, track.offsetHeight - window.innerHeight);
      const progress = reducedMotion.matches ? 0.8 : clamp(-bounds.top / scrollRange);
      const sky = skyAt(progress);
      const sunTravel = smooth(progress / 0.5);
      const sunFade = 1 - smooth((progress - 0.22) / 0.28);
      const moonReveal = smooth((progress - 0.4) / 0.4);
      const textShift = smooth((progress - 0.52) / 0.36);

      track.style.setProperty("--scene-progress", progress.toFixed(4));
      track.style.setProperty("--sky-top", asRgb(sky.top));
      track.style.setProperty("--sky-bottom", asRgb(sky.bottom));
      track.style.setProperty("--sun-top", `${30 + sunTravel * 20}svh`);
      track.style.setProperty("--sun-opacity", sunFade.toFixed(3));
      track.style.setProperty("--moon-opacity", moonReveal.toFixed(3));
      track.style.setProperty("--moon-top", `${40 - moonReveal * 21}svh`);
      track.style.setProperty("--night-plate", smooth((progress - 0.3) / 0.45).toFixed(3));
      track.style.setProperty("--copy-color", mixColor([248, 245, 240], [196, 154, 90], textShift));
      track.dataset.sceneState = progress < 0.4 ? "golden" : progress < 0.7 ? "twilight" : "night";

      if (reducedMotion.matches) video?.pause();
    };

    const schedulePaint = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const syncVideoPreference = () => {
      schedulePaint();
      if (!video) return;
      if (reducedMotion.matches) {
        video.pause();
      } else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        void video.play().catch(() => undefined);
      }
    };

    schedulePaint();
    window.addEventListener("scroll", schedulePaint, { passive: true });
    window.addEventListener("resize", schedulePaint, { passive: true });
    reducedMotion.addEventListener("change", syncVideoPreference);

    return () => {
      window.removeEventListener("scroll", schedulePaint);
      window.removeEventListener("resize", schedulePaint);
      reducedMotion.removeEventListener("change", syncVideoPreference);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={trackRef} className="akashic-track" aria-label="La memoria del alma, escena junto al mar">
      <div className="akashic-stage">
        <div className="akashic-sky" aria-hidden="true" />
        <div className="akashic-sun" aria-hidden="true" />
        <div className="akashic-moon" aria-hidden="true">
          <span className="akashic-moon-face" />
        </div>

        <div className="akashic-plate akashic-plate-day">
          <Image
            src="/media/banner-placa-dorada.webp"
            alt="Mujer de pie frente al mar, en una playa de arena clara"
            fill
            priority
            sizes="100vw"
            quality={82}
            className="akashic-plate-image"
          />
        </div>
        <div className="akashic-plate akashic-plate-night" aria-hidden="true">
          <Image
            src="/media/banner-placa-noche.webp"
            alt=""
            fill
            loading="lazy"
            sizes="100vw"
            quality={78}
            className="akashic-plate-image"
          />
        </div>

        <video
          ref={videoRef}
          className="akashic-motion-plate"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster="/media/banner-placa-dorada.webp"
          aria-hidden="true"
          onCanPlay={(event) => {
            event.currentTarget.dataset.ready = "true";
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) event.currentTarget.pause();
          }}
          onError={(event) => {
            event.currentTarget.dataset.failed = "true";
          }}
        >
          <source src="/media/memoria-916.webm" type="video/webm" media="(max-width: 767px)" />
          <source src="/media/memoria-916.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/media/memoria-169.webm" type="video/webm" media="(min-width: 768px)" />
          <source src="/media/memoria-169.mp4" type="video/mp4" media="(min-width: 768px)" />
        </video>

        <div className="akashic-horizon-shade" aria-hidden="true" />
        <div className="akashic-copy-scrim" aria-hidden="true" />

        <div className="akashic-runes" aria-hidden="true">
          <div className="akashic-rune-side akashic-rune-side-left">
            <span className="akashic-rune-stone">ᛞ</span>
            <span className="akashic-rune-stone">ᚨ</span>
            <span className="akashic-rune-stone">ᚲ</span>
          </div>
          <div className="akashic-rune-side akashic-rune-side-right">
            <span className="akashic-rune-stone">ᛚ</span>
            <span className="akashic-rune-stone">ᛟ</span>
            <span className="akashic-rune-stone">ᛗ</span>
          </div>
        </div>

        <div className="akashic-copy">
          <Eyebrow light>{hero.eyebrow}</Eyebrow>
          <h1 className="akashic-display">
            {hero.titleTop}
            <br />
            <em>{hero.titleBottom}</em>
          </h1>
          <div className="akashic-copy-rule" aria-hidden="true" />
          <p className="akashic-copy-paragraph">{hero.subtitle}</p>
          <div className="akashic-hero-actions">
            <AkashicBookingCTA
              className="akashic-action-primary"
              label="Reservar mi lectura de Registros Akáshicos"
            >
              {hero.primaryCta}
              <ArrowRight size={15} aria-hidden="true" />
            </AkashicBookingCTA>
            <a href={hero.secondaryHref} className="akashic-action-secondary">
              {hero.secondaryCta}
              <ArrowDown size={14} aria-hidden="true" />
            </a>
            <Link href="/#agenda" className="akashic-action-tertiary">
              Ver próximos rituales
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className="akashic-copy-meta">{hero.meta.join(" · ")}</p>
        </div>

        <div className="akashic-vignette" aria-hidden="true" />
        <svg className="akashic-film-grain" aria-hidden="true" focusable="false" preserveAspectRatio="none">
          <filter id="akashic-film-noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0.13" />
            </feComponentTransfer>
          </filter>
          <rect width="100%" height="100%" filter="url(#akashic-film-noise)" />
        </svg>
      </div>
    </section>
  );
}
