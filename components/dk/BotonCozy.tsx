'use client';

import type { ButtonHTMLAttributes } from 'react';
import './cozy.css';

const CUENTAS = ['#a3211f', '#dd5a14', '#e7a70f', '#1f8a5b', '#2458b8', '#6432a8', '#cfd0ee'];

/** Presentación del botón flotante; el onClick y el estado siguen perteneciendo al chat actual. */
export function BotonCozy({
  className = '',
  type = 'button',
  'aria-label': ariaLabel = 'Preguntar a Cozy',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const clases = ['dk-cozy', className].filter(Boolean).join(' ');

  return (
    <button type={type} aria-label={ariaLabel} {...props} className={clases}>
      <span aria-hidden className="dk-cozy-texto font-sans">
        Preguntar a Cozy
      </span>
      <span aria-hidden className="dk-cozy-orbe">
        <span className="dk-cozy-cuentas">
          {CUENTAS.map((color, indice) => (
            <i
              key={color}
              style={{
                background: color,
                transform: `rotate(${(indice * 360) / 7}deg) translateY(-34px)`,
              }}
            />
          ))}
        </span>
        <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
          <defs>
            <linearGradient id="dk-fuego" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#E8772E" />
              <stop offset=".55" stopColor="#F2A93B" />
              <stop offset="1" stopColor="#FFE7B0" />
            </linearGradient>
          </defs>
          <path
            className="dk-llama"
            fill="url(#dk-fuego)"
            d="M24 4c2 8 12 12 12 24a12 12 0 0 1-24 0c0-5 2-8 5-11 0 4 1.5 6 4 7-2-8 0-14 3-20Z"
          />
          <path
            className="dk-llama dk-llama-2"
            fill="#FFF3D6"
            d="M24.5 24c1 4 6 6 6 11a6.5 6.5 0 0 1-13 0c0-3 1.5-4.5 3-6 .2 2 1 3 2.2 3.5-.7-3.5.3-6 1.8-8.5Z"
          />
        </svg>
      </span>
    </button>
  );
}
