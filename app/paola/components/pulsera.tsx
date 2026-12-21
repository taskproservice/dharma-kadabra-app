"use client";
import { useEffect, useRef, useState } from "react";
import { Orb, Reveal, useReducedMotion, useVisible, type Vars } from "./shared";
const materials = [
  [
    "Ojo de tigre",
    "#d9a441",
    "#6b3f10",
    "Tradicionalmente ligado a la protección y la determinación.",
  ],
  [
    "Amatista",
    "#a77bd6",
    "#3d1f66",
    "Tradicionalmente ligada a la calma y la intuición.",
  ],
  [
    "Cuarzo rosa",
    "#f6cfd2",
    "#b9737c",
    "Tradicionalmente ligado al amor y la ternura.",
  ],
  [
    "Aventurina verde",
    "#59b58f",
    "#14513a",
    "Apertura y afecto, según la tradición.",
  ],
  [
    "Cuarzo blanco",
    "#ffffff",
    "#a9a8b8",
    "Tradicionalmente ligado a la claridad y la conexión.",
  ],
];
export function Pulsera() {
  const [selected, setSelected] = useState(0),
    br = useRef<HTMLDivElement>(null),
    angle = useRef(0),
    visible = useVisible(br),
    reduced = useReducedMotion(),
    material = materials[selected];
  useEffect(() => {
    const el = br.current;
    if (!el || !visible || reduced) return;
    let frame = 0;
    const loop = () => {
      angle.current += 0.25;
      el.style.setProperty("--rz", `${angle.current}deg`);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced]);
  return (
    <section className="s mk" id="pulsera">
      <Orb diameter="64px" color="#E3B23C" right="4%" top="8%" />
      <div className="wrap two">
        <Reveal>
          <p className="k">Diseño personalizado</p>
          <h2>
            Lo diseñamos <em>a tu medida.</em>
          </h2>
          <p className="lead">
            Si ninguna pieza te llamó, quizá la tuya todavía no existe.
            Cuéntanos tu intención y la creamos contigo. Elige una piedra y
            mírala girar.
          </p>
          <div className="chp" style={{ marginTop: "1.4rem" }}>
            {materials.map((m, i) => (
              <button
                key={m[0]}
                className={selected === i ? "on" : ""}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                {m[0]}
              </button>
            ))}
          </div>
          <p className="cap">{material[3]}</p>
          <div className="cta">
            <a className="btn b1" href="/tienda#personalizado">
              Diseñar la mía
            </a>
          </div>
        </Reveal>
        <Reveal className="stage3" style={{ "--rd": ".15s" } as Vars}>
          <div className="sh" />
          <div className="br" ref={br} aria-label={`Pulsera de ${material[0]}`}>
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * 2 * Math.PI) / 24;
              return (
                <i
                  key={i}
                  className="bd"
                  style={
                    {
                      left: `${50 + 42 * Math.cos(a)}%`,
                      top: `${50 + 42 * Math.sin(a)}%`,
                      "--w": "9.5%",
                      "--c1": material[1],
                      "--c2": material[2],
                    } as Vars
                  }
                />
              );
            })}
            <i
              className="bd"
              style={
                {
                  left: "50%",
                  top: "92%",
                  "--w": "15%",
                  "--c1": "#e8e1d4",
                  "--c2": "#5f574e",
                  display: "grid",
                  placeItems: "center",
                  font: "400 1.5rem var(--font-runes), 'Segoe UI Symbol'",
                  color: "#f0d8a0",
                  fontStyle: "normal",
                } as Vars
              }
            >
              ᚠ
            </i>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
