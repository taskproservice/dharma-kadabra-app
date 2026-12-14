'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { HeroGenesis } from '@/components/dk/HeroGenesis';

type BowlDetail = { frequency?: number; volume?: number };

function playBowl(context: AudioContext, frequency: number, volume: number, lastToneAt: { current: number }) {
  const startAt = context.currentTime;
  if (startAt - lastToneAt.current < 0.18) return;
  lastToneAt.current = startAt;

  [1, 2.76, 5.4].forEach((harmonic, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency * harmonic;
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(volume / (index * 3 + 1), startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4 - index * 0.6);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 2.5);
  });
}

/** Carrusel editorial de la portada: se mantiene, pero espera a que Génesis termine. */
export function HomeHero() {
  const [activeScene, setActiveScene] = useState(0);
  const [introReady, setIntroReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const userChangedScene = useRef(false);
  const audioContext = useRef<AudioContext | null>(null);
  const lastToneAt = useRef(Number.NEGATIVE_INFINITY);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionPreference = () => setReducedMotion(media.matches);
    syncMotionPreference();
    media.addEventListener('change', syncMotionPreference);
    return () => media.removeEventListener('change', syncMotionPreference);
  }, []);

  useEffect(() => {
    if (!introReady || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!userChangedScene.current) setActiveScene((scene) => (scene + 1) % 3);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [introReady, reducedMotion]);

  useEffect(() => {
    const onBowl = (event: Event) => {
      const context = audioContext.current;
      if (!soundEnabled || !context || context.state === 'closed') return;
      const detail = (event as CustomEvent<BowlDetail>).detail ?? {};
      playBowl(
        context,
        Number.isFinite(detail.frequency) ? detail.frequency! : 432,
        Number.isFinite(detail.volume) ? detail.volume! : 0.05,
        lastToneAt,
      );
    };
    window.addEventListener('dk:bowl', onBowl);
    return () => window.removeEventListener('dk:bowl', onBowl);
  }, [soundEnabled]);

  useEffect(
    () => () => {
      void audioContext.current?.close();
    },
    [],
  );

  const introComplete = () => {
    setIntroReady(true);
    if (!userChangedScene.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveScene(1);
    }
  };

  const goToScene = (scene: number) => {
    userChangedScene.current = true;
    setActiveScene(scene);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (!next) return;

    const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
    const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextConstructor) return;

    const context = audioContext.current ?? new AudioContextConstructor();
    audioContext.current = context;
    if (context.state === 'suspended') void context.resume();
    playBowl(context, 432, 0.08, lastToneAt);
  };

  return (
    <HeroGenesis activeScene={activeScene} onIntroComplete={introComplete}>
      <div className={`scene s1${activeScene === 0 ? ' is-active' : ''}`} aria-hidden={activeScene !== 0}>
        <p className="kicker">Escucha lo que tu alma ya sabe</p>
        <h2>
          Tu camino
          <br />
          interior merece
          <br />
          ser <em>escuchado.</em>
        </h2>
        <p className="lead">Rituales, lecturas y acompañamiento consciente para cada etapa.</p>
        <div className="cta">
          <Link className="btn gold" href="/tienda" data-dk="iman">
            Explorar colección →
          </Link>
          <a className="btn glass" href="#paola" data-dk="iman">
            Quiénes somos
          </a>
        </div>
      </div>

      <div className={`scene s3${activeScene === 2 ? ' is-active' : ''}`} aria-hidden={activeScene !== 2}>
        <p>Conecta · Transforma · Armoniza</p>
      </div>

      <div className="ctrl">
        <div id="steps" aria-label="Escenas del hero">
          <b id="count">0{activeScene + 1}</b>
          <span>/ 03</span>
          {[0, 1, 2].map((scene) => (
            <button
              key={scene}
              type="button"
              aria-label={`Escena ${scene + 1}`}
              aria-pressed={activeScene === scene}
              className={activeScene === scene ? 'on' : undefined}
              onClick={() => goToScene(scene)}
            />
          ))}
        </div>
        <button
          id="snd"
          type="button"
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Desactivar sonido' : 'Activar sonido'}
          onClick={toggleSound}
        >
          <i />
          <span>{soundEnabled ? 'Sonido activo' : 'Activar sonido'}</span>
        </button>
        <div>
          <button className="round" id="prev" type="button" aria-label="Escena anterior" onClick={() => goToScene((activeScene + 2) % 3)}>
            ←
          </button>
          <button className="round" id="next" type="button" aria-label="Escena siguiente" onClick={() => goToScene((activeScene + 1) % 3)}>
            →
          </button>
        </div>
      </div>
    </HeroGenesis>
  );
}
