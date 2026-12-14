'use client';

import { useEffect, useRef } from 'react';
import { CHAKRAS } from './motor';

type Particle = { x: number; y: number; vx: number; vy: number; life: number; radius: number; color: string };

/** Aro dorado y pequeñas esferas al hacer clic; no oculta ni reemplaza el cursor nativo. */
export function Cursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let particles: Particle[] = [];
    let animationFrame = 0;
    let x = -100;
    let y = -100;
    let followX = -100;
    let followY = -100;
    let radius = 14;
    let targetRadius = 14;
    let tracking = false;

    const resize = () => {
      const pixelRatio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * pixelRatio;
      canvas.height = innerHeight * pixelRatio;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const paint = () => {
      context.clearRect(0, 0, innerWidth, innerHeight);
      particles = particles.filter((particle) => (particle.life -= 0.025) > 0);
      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.015;
        context.globalAlpha = particle.life;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius * particle.life, 0, Math.PI * 2);
        context.fill();
      });

      followX += (x - followX) * 0.2;
      followY += (y - followY) * 0.2;
      radius += (targetRadius - radius) * 0.18;
      if (tracking) {
        context.globalAlpha = 0.8;
        context.strokeStyle = '#C59B5F';
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(followX, followY, radius, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalAlpha = 1;

      const settled = particles.length === 0 && Math.abs(x - followX) < 0.2 && Math.abs(y - followY) < 0.2 && Math.abs(targetRadius - radius) < 0.2;
      animationFrame = settled ? 0 : requestAnimationFrame(paint);
    };

    const wake = () => {
      if (!animationFrame) animationFrame = requestAnimationFrame(paint);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (!tracking) {
        followX = event.clientX;
        followY = event.clientY;
        tracking = true;
      }
      x = event.clientX;
      y = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      targetRadius = target?.closest('a,button,[role="button"],[data-dk~="tarjeta"]') ? 26 : 14;
      if (particles.length < 60) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.6,
          vy: Math.random() * 0.4,
          life: 0.8,
          radius: 2.2,
          color: '#C59B5F',
        });
      }
      wake();
    };
    const burst = (event: MouseEvent) => {
      if (event.detail === 0) return;
      CHAKRAS.forEach(([, color], index) => {
        const angle = (index / CHAKRAS.length) * Math.PI * 2;
        particles.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * 2.2,
          vy: Math.sin(angle) * 2.2,
          life: 1,
          radius: 5,
          color,
        });
      });
      wake();
    };
    const leave = () => {
      tracking = false;
      wake();
    };

    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('click', burst, true);
    document.documentElement.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(animationFrame);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      removeEventListener('click', burst, true);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="dk-home-cursor" />;
}
