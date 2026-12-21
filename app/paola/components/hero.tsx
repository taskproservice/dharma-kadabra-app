"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  RuneRing,
  useReducedMotion,
  useVisible,
  type OpenCalendar,
  type Vars,
} from "./shared";

export function Hero({ openCalendar }: { openCalendar: OpenCalendar }) {
  const track = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null),
    sky = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ context: AudioContext; gain: GainNode } | null>(null);
  const [sound, setSound] = useState(false),
    [shooting, setShooting] = useState<{
      x: number;
      y: number;
      key: number;
    } | null>(null);
  const reduced = useReducedMotion(),
    visible = useVisible(stage);
  useEffect(() => {
    const t = track.current,
      s = stage.current,
      background = sky.current;
    if (!t || !s || !background) return;
    const keys: [number, number[], number[]][] = [
      [0, [92, 134, 190], [255, 184, 112]],
      [0.4, [58, 56, 124], [246, 134, 106]],
      [0.7, [16, 18, 54], [92, 70, 126]],
      [1, [6, 8, 28], [32, 36, 80]],
    ];
    const clamp = (a: number, b: number, x: number) =>
      Math.min(1, Math.max(0, (x - a) / (b - a)));
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = t.getBoundingClientRect(),
        hdr = parseFloat(getComputedStyle(s).top) || 0;
      const p = reduced
        ? 0.8
        : Math.min(
            1,
            Math.max(0, (hdr - r.top) / (r.height - s.offsetHeight || 1)),
          );
      let i = 0;
      while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
      const a = keys[i],
        b = keys[i + 1],
        u = (p - a[0]) / (b[0] - a[0]);
      const mix = (x: number[], y: number[]) =>
        x.map((v, j) => Math.round(v + (y[j] - v) * u)).join(",");
      background.style.background = `linear-gradient(rgb(${mix(a[1], b[1])}),rgb(${mix(a[2], b[2])}) 38%)`;
      const e = p * p * (3 - 2 * p);
      t.style.setProperty("--n", String(clamp(0.3, 0.75, p)));
      t.style.setProperty("--sun", String(1 - clamp(0.22, 0.5, p)));
      t.style.setProperty("--sy", `calc(var(--u)*${30 + e * 20})`);
      t.style.setProperty("--moon", String(clamp(0.4, 0.8, p)));
      t.style.setProperty(
        "--moon-y",
        `calc(var(--u)*${40 - clamp(0.35, 1, p) * 21})`,
      );
      t.style.setProperty("--b", String(1 - 0.45 * clamp(0.2, 0.8, p)));
      t.style.setProperty("--e", String(reduced ? 0 : e));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);
  useEffect(() => {
    const cv = canvas.current,
      ctx = cv?.getContext("2d");
    if (!cv || !ctx || reduced || !visible) return;
    let points: { x: number; y: number; r: number; v: number; p: number }[] =
      [];
    let frame = 0;
    const resize = () => {
      cv.width = cv.clientWidth;
      cv.height = cv.clientHeight;
      points = Array.from({ length: 70 }, () => ({
        x: Math.random() * cv.width,
        y: Math.random() * cv.height,
        r: Math.random() * 1.8 + 0.5,
        v: Math.random() * 0.35 + 0.1,
        p: Math.random() * 6,
      }));
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const moon =
        Number(getComputedStyle(track.current!).getPropertyValue("--moon")) ||
        0;
      points.forEach((q) => {
        q.y -= q.v;
        q.x += Math.sin(t / 1800 + q.p) * 0.3;
        if (q.y < -5) {
          q.y = cv.height + 5;
          q.x = Math.random() * cv.width;
        }
        ctx.globalAlpha =
          (0.25 + 0.55 * moon) * (0.5 + 0.5 * Math.sin(t / 700 + q.p));
        ctx.fillStyle = "#ffe2a6";
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, cv.width, cv.height);
    };
  }, [reduced, visible]);
  useEffect(() => {
    if (reduced || !visible) return;
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        !track.current ||
        Number(getComputedStyle(track.current).getPropertyValue("--moon")) <=
          0.6
      )
        return;
      setShooting({
        x: 45 + Math.random() * 50,
        y: 4 + Math.random() * 18,
        key: Date.now(),
      });
    }, 6500);
    return () => clearInterval(timer);
  }, [reduced, visible]);
  useEffect(() => {
    if (reduced) {
      track.current?.style.removeProperty("--mx");
      track.current?.style.removeProperty("--my");
    }
  }, [reduced]);
  useEffect(
    () => () => {
      void audio.current?.context.close();
    },
    [],
  );
  useEffect(() => {
    const context = audio.current?.context;
    if (!context) return;
    if (sound && visible) void context.resume();
    else void context.suspend();
  }, [sound, visible]);
  const toggleSound = () => {
    if (!audio.current) {
      const context = new AudioContext(),
        length = context.sampleRate * 4,
        buffer = context.createBuffer(2, length, context.sampleRate);
      for (let c = 0; c < 2; c++) {
        const data = buffer.getChannelData(c);
        let last = 0;
        for (let i = 0; i < length; i++) {
          last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
          data[i] = last * 3.5;
        }
      }
      const source = context.createBufferSource(),
        filter = context.createBiquadFilter(),
        wave = context.createGain(),
        osc = context.createOscillator(),
        oscGain = context.createGain(),
        gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = 650;
      wave.gain.value = 0.3;
      osc.frequency.value = 0.11;
      oscGain.gain.value = 0.22;
      gain.gain.value = 0;
      osc.connect(oscGain).connect(wave.gain);
      source
        .connect(filter)
        .connect(wave)
        .connect(gain)
        .connect(context.destination);
      source.start();
      osc.start();
      audio.current = { context, gain };
    }
    const next = !sound;
    void audio.current.context.resume();
    audio.current.gain.gain.setTargetAtTime(
      next ? 0.7 : 0,
      audio.current.context.currentTime,
      0.6,
    );
    setSound(next);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduced || !window.matchMedia("(pointer:fine)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--mx",
      String((e.clientX / window.innerWidth) * 2 - 1),
    );
    e.currentTarget.style.setProperty(
      "--my",
      String(((e.clientY - r.top) / window.innerHeight) * 2 - 1),
    );
  };
  const stones = [
    ["ᛞ", 9, "0s", "left", "7%", 15],
    ["ᚨ", 6, "-3s", "left", "16%", 7],
    ["ᚲ", 5, "-5s", "left", "2%", 5],
    ["ᛚ", 10, "-1s", "right", "6%", 13],
    ["ᛟ", 6, "-4s", "right", "17%", 6],
    ["ᛗ", 5, "-2s", "right", "2%", 4],
  ] as const;
  return (
    <section
      ref={track}
      className="mh-track"
      data-motion-visible={visible}
      aria-label="La memoria del alma"
      onPointerMove={move}
      onPointerLeave={() => {
        track.current?.style.removeProperty("--mx");
        track.current?.style.removeProperty("--my");
      }}
    >
      <div ref={stage} className="mh-stage">
        <div ref={sky} className="mh-sky" />
        <div className="mh-sun" />
        <div className="mh-moon" />
        <div className="mh-plate">
          <img
            src="/media/mh-dorada.webp"
            alt="Mujer de blanco caminando por una playa de agua turquesa"
            fetchPriority="high"
          />
          <img
            className="mh-n"
            src="/media/mh-noche.webp"
            alt=""
            loading="lazy"
          />
        </div>
        <div className="mh-halo" />
        <button className="mh-snd" aria-pressed={sound} onClick={toggleSound}>
          ♪ {sound ? "Sonido activado" : "Sonido del mar"}
        </button>
        <div className="mh-rays" />
        <div className="mh-ring">
          <RuneRing count={18} radius="calc(var(--u)*-29)" />
        </div>
        <canvas ref={canvas} className="mh-dust" />
        <div className="mh-shade" />
        <div className="mh-stones" aria-hidden="true">
          {stones.map(([r, s, d, side, position, bt]) => (
            <i
              key={r}
              style={
                { "--s": s, "--d": d, [side]: position, "--bt": bt } as Vars
              }
            >
              {r}
            </i>
          ))}
        </div>
        <div className="mh-grain" aria-hidden="true" />
        {shooting && !reduced && visible && (
          <i
            key={shooting.key}
            className="mh-ss"
            style={{ left: `${shooting.x}%`, top: `${shooting.y}svh` }}
          />
        )}
        <div className="mh-copy">
          <p className="mh-k">
            PAOLA HERNÁNDEZ · CEO Y FUNDADORA DE DHARMA KADABRA
          </p>
          <h1>
            La memoria
            <br />
            <span>del alma</span>
          </h1>
          <p className="mh-p">
            Todo lo que tu alma ha vivido y aprendido habita en una memoria
            sutil. Abrimos ese espacio para escuchar sus respuestas, traer luz a
            tus encrucijadas y reconectar con tu verdad interior.
          </p>
          <div className="mh-cta">
            <a className="mh-b1" href="/agenda" onClick={openCalendar}>
              Reservar mi lectura →
            </a>
            <a className="mh-b2" href="#intro">
              Conocer la tradición ↓
            </a>
          </div>
          <a className="mh-link" href="/#rituales">
            Ver próximos rituales →
          </a>
          <p className="mh-chips">
            <span>RUNAS</span>
            <span>PULSERAS Y COLLARES</span>
            <span>LIMPIEZA Y CANALIZACIÓN</span>
          </p>
        </div>
      </div>
    </section>
  );
}
