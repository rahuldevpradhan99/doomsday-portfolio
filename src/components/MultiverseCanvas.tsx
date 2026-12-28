import { useEffect, useRef } from 'react';

interface MultiverseCanvasProps {
  incursionMode: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isDoom: boolean;
}

/**
 * Battlefield Canvas: Doctor Doom's emerald arcane energy clashing against
 * rising crimson/gold embers from the fallen Avengers' last stand.
 */
export function MultiverseCanvas({ incursionMode }: MultiverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const incursionRef = useRef(incursionMode);

  useEffect(() => {
    incursionRef.current = incursionMode;
  }, [incursionMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -9999, y: -9999 };
    const count = Math.min(95, Math.floor((width * height) / 14000));
    const embers: Ember[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -(Math.random() * 0.9 + 0.25), // Rising battlefield sparks
      size: Math.random() * 2.4 + 0.8,
      alpha: Math.random() * 0.65 + 0.2,
      isDoom: idx % 2 === 0,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isLastStand = incursionRef.current;
      const speedMult = isLastStand ? 1.7 : 1;

      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];

        // Cursor shockwave / blast deflection
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 0.1) {
          const force = (160 - dist) / 160;
          p.vx += (dx / dist) * force * 0.42;
          p.vy += (dy / dist) * force * 0.42;
        }

        p.vx *= 0.98;
        p.vy = p.vy * 0.985 - 0.015; // Keep embers drifting upward
        if (Math.abs(p.vx) < 0.1) p.vx += (Math.random() - 0.5) * 0.06;

        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
          p.vy = -(Math.random() * 0.9 + 0.25);
        }
        if (p.y > height + 20) p.y = 0;

        // Doom particles = emerald green; Avengers embers = crimson/amber
        const color = isLastStand
          ? p.isDoom
            ? `rgba(239, 68, 68, ${p.alpha})`
            : `rgba(245, 158, 11, ${p.alpha})`
          : p.isDoom
          ? `rgba(0, 255, 157, ${p.alpha})`
          : `rgba(239, 68, 68, ${p.alpha * 0.72})`;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Clashing energy arcs between nearby Doom & Avenger embers
        for (let j = i + 1; j < embers.length; j++) {
          const q = embers[j];
          const ldx = p.x - q.x;
          const ldy = p.y - q.y;
          const ldist = Math.hypot(ldx, ldy);
          if (ldist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            const lineRgb = isLastStand ? '239, 68, 68' : p.isDoom !== q.isDoom ? '212, 175, 55' : '16, 185, 129';
            ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - ldist / 120) * 0.2})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (mouse.x > 0 && mouse.y > 0) {
        const auraRgb = isLastStand ? '239, 68, 68' : '0, 255, 157';
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, 145);
        grad.addColorStop(0, `rgba(${auraRgb}, 0.14)`);
        grad.addColorStop(1, `rgba(${auraRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 145, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
