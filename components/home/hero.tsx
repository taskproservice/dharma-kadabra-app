'use client';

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

/** Hero único de Génesis: conserva la lógica de audio que ya usa la portada. */
export function HomeHero() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioContext = useRef<AudioContext | null>(null);
  const lastToneAt = useRef(Number.NEGATIVE_INFINITY);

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
    <HeroGenesis
      hrefColeccion="/tienda"
      hrefNosotros="#paola"
      sonido={{ activo: soundEnabled, alternar: toggleSound }}
    />
  );
}
