'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { CHAKRAS, crearGenesis } from './motor';

const HERO_VIDEO = process.env.NEXT_PUBLIC_HOME_HERO_VIDEO?.trim();
const HERO_POSTER = process.env.NEXT_PUBLIC_HOME_HERO_POSTER?.trim();

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

type HeroGenesisProps = {
  children?: ReactNode;
  activeScene: number;
  onIntroComplete?: () => void;
};

/** Canvas de Génesis: crea el sistema de chakras y su órbita sin bloquear el HTML del hero. */
export function HeroGenesis({ children, activeScene, onIntroComplete }: HeroGenesisProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const onCompleteRef = useRef(onIntroComplete);
  onCompleteRef.current = onIntroComplete;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const label = labelRef.current;
    if (!section || !canvas || !label) return;

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alreadySeen = () => {
      try {
        return sessionStorage.getItem('dk-genesis') === '1';
      } catch {
        return false;
      }
    };

    let time = reduceMotion ? 14 : alreadySeen() ? 10.5 : 0;
    let previousFrame = 0;
    let frame = 0;
    let inViewport = false;
    let visible = false;
    let alive = true;
    let completed = false;
    let mouseX = 0;
    let mouseY = 0;
    let hovered = -1;
    let draw: ReturnType<typeof crearGenesis> | null = null;
    let touchable: { i: number; x: number; y: number; r: number }[] = [];
    let idleId: number | undefined;
    let idleTimer: number | undefined;
    let videoIdleReady = false;

    const completeIntro = () => {
      if (completed) return;
      completed = true;
      try {
        sessionStorage.setItem('dk-genesis', '1');
      } catch {
        // Storage may be disabled; the animation remains fully usable.
      }
      onCompleteRef.current?.();
    };

    const paint = (delta: number) => {
      if (!draw) return;
      const progress = reduceMotion
        ? 0
        : Math.min(
            1,
            Math.max(0, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - innerHeight)),
          );
      time += delta * (scrollY > 40 && time < 13 ? 5 : 1);
      touchable = draw(time, mouseX, mouseY, progress, hovered);
      section.style.setProperty('--fin', String(Math.min(1, Math.max(0, (time - 10.6) / 1.4))));
      section.style.setProperty('--p', String(progress));
      section.dataset.fase = time < 10.6 ? 'intro' : 'lista';

      const target = touchable.find((item) => item.i === hovered);
      label.style.opacity = target ? '1' : '0';
      if (target) {
        const scale = canvas.clientWidth / canvas.width;
        label.textContent = CHAKRAS[target.i][0];
        label.style.translate = `calc(${target.x * scale}px - 50%) ${(target.y - target.r) * scale - 38}px`;
      }

      if (time >= 13) completeIntro();
    };

    const skipIntro = () => {
      time = 14;
      if (draw) paint(0);
      else {
        section.style.setProperty('--fin', '1');
        section.dataset.fase = 'lista';
        completeIntro();
      }
    };
    skipRef.current = skipIntro;

    const cycle = (now: number) => {
      frame = 0;
      if (!alive || !visible || reduceMotion) return;
      const delta = previousFrame ? Math.min(0.05, (now - previousFrame) / 1000) : 0;
      previousFrame = now;
      paint(delta);
      frame = requestAnimationFrame(cycle);
    };

    const schedule = () => {
      if (alive && visible && !reduceMotion && !frame) {
        previousFrame = 0;
        frame = requestAnimationFrame(cycle);
      }
    };

    const resize = () => {
      const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * pixelRatio);
      canvas.height = Math.round(canvas.clientHeight * pixelRatio);
      paint(0);
    };

    const findChakra = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      const scale = canvas.width / bounds.width;
      const x = (event.clientX - bounds.left) * scale;
      const y = (event.clientY - bounds.top) * scale;
      return touchable.find((item) => Math.hypot(item.x - x, item.y - y) < Math.max(item.r * 1.3, 22 * scale))?.i ?? -1;
    };

    const move = (event: PointerEvent) => {
      if (reduceMotion) return;
      mouseX = event.clientX / innerWidth - 0.5;
      mouseY = event.clientY / innerHeight - 0.5;
      const nextHovered = findChakra(event);
      if (nextHovered !== hovered && nextHovered >= 0) {
        const frequency = [396, 417, 432, 528, 639][nextHovered % 5];
        window.dispatchEvent(new CustomEvent('dk:bowl', { detail: { frequency } }));
      }
      hovered = nextHovered;
      canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    };

    const select = (event: PointerEvent) => {
      const index = findChakra(event);
      if (index < 0) return;
      window.dispatchEvent(new CustomEvent('dk:bowl', { detail: { frequency: 396, volume: 0.1 } }));
      window.dispatchEvent(new CustomEvent('dk:chakra', { detail: { i: index } }));
      document.getElementById('chakras')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    const leaveCanvas = () => {
      hovered = -1;
      canvas.style.cursor = '';
      label.style.opacity = '0';
    };
    const startVideo = () => {
      const video = videoRef.current;
      if (!alive || reduceMotion || !videoIdleReady || !visible || document.hidden || !video || !HERO_VIDEO) return;
      if (!video.src) video.src = HERO_VIDEO;
      void video.play().catch(() => {
        // The canvas and poster remain as the complete fallback.
      });
    };
    const enableVideoAfterIdle = () => {
      videoIdleReady = true;
      startVideo();
    };
    const onVisibilityChange = () => {
      visible = inViewport && !document.hidden;
      if (visible) {
        schedule();
        startVideo();
      } else {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        videoRef.current?.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      visible = inViewport && !document.hidden;
      if (visible) {
        schedule();
        startVideo();
      } else {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        videoRef.current?.pause();
      }
    });

    const font = getComputedStyle(document.documentElement).getPropertyValue('--font-runas').trim() || '"Noto Runic"';
    Promise.resolve(document.fonts.load(`20px ${font}`, 'ᚠ'))
      .catch(() => [])
      .then(() => {
        if (!alive) return;
        if (!canvas.getContext('2d')) {
          section.dataset.fase = 'lista';
          section.style.setProperty('--fin', '1');
          completeIntro();
          return;
        }
        draw = crearGenesis(canvas, font, Boolean(HERO_VIDEO));
        resize();
        observer.observe(section);
        addEventListener('resize', resize);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('pointerleave', leaveCanvas);
        canvas.addEventListener('pointerup', select);
        document.addEventListener('visibilitychange', onVisibilityChange);

        const video = videoRef.current;

        if (reduceMotion) {
          paint(0);
          completeIntro();
        } else {
          schedule();
          if (video && HERO_VIDEO) {
            const idleWindow = window as IdleWindow;
            if (idleWindow.requestIdleCallback) {
              idleId = idleWindow.requestIdleCallback(enableVideoAfterIdle, { timeout: 2400 });
            } else {
              idleTimer = window.setTimeout(enableVideoAfterIdle, 1800);
            }
          }
        }
      });

    return () => {
      alive = false;
      skipRef.current = () => {};
      if (frame) cancelAnimationFrame(frame);
      if (idleId !== undefined) (window as IdleWindow).cancelIdleCallback?.(idleId);
      if (idleTimer !== undefined) clearTimeout(idleTimer);
      videoRef.current?.pause();
      observer.disconnect();
      removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leaveCanvas);
      canvas.removeEventListener('pointerup', select);
    };
  }, []);

  return (
    <section ref={sectionRef} id="inicio" data-fase="intro" className="dk-hero">
      <div className="dk-hero-camara">
        {HERO_VIDEO ? (
          <video
            ref={videoRef}
            className="dk-hero-video"
            poster={HERO_POSTER || undefined}
            muted
            playsInline
            loop
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
          />
        ) : null}
        <canvas
          ref={canvasRef}
          className="dk-hero-canvas"
          role="img"
          aria-label="Las esferas de los siete chakras forman un sistema alrededor de la estrella de Dharma Kadabra"
        />
        <div
          className="dk-hero-nombre"
          style={{ '--escena-marca': activeScene === 1 ? 1 : 0 } as CSSProperties}
        >
          <h1 className="font-serif">
            <span>DHARMA</span>{' '}
            <span className="dk-oro-vivo">KADABRA</span>
          </h1>
          <p className="font-sans">Talismanes maestros · Registros akáshicos</p>
        </div>
        <div className="dk-hero-escenas">{children}</div>
        <div ref={labelRef} aria-hidden="true" className="dk-rotulo" />
        <button type="button" onClick={() => skipRef.current()} className="dk-saltar font-sans">
          Saltar intro
        </button>
      </div>
    </section>
  );
}
