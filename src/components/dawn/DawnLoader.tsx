import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

interface DawnLoaderProps {
  onComplete: () => void;
  onSkipToReader: () => void;
}

/**
 * Brief, original sunlit curtain loader that auto-transitions cleanly into the
 * 60 FPS Brand New Day 3D skyline once assets are ready (with an optional Reader View jump).
 */
export function DawnLoader({ onComplete, onSkipToReader }: DawnLoaderProps) {
  const { active, progress } = useProgress();
  const [pct, setPct] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const ramp = Math.min(100, Math.round((elapsed / 950) * 100));
      const next = Math.max(ramp, Math.round(progress));
      setPct((prev) => (next > prev ? Math.min(100, next) : prev));
      if (elapsed < 1000) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  useEffect(() => {
    if (pct >= 100 && !active) {
      const t = window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(onComplete, 320);
      }, 220);
      return () => clearTimeout(t);
    }
    const failsafe = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(onComplete, 320);
    }, 2200);
    return () => clearTimeout(failsafe);
  }, [pct, active, onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 140,
        background: 'linear-gradient(160deg, #f5f7fb 0%, #eaf0f8 55%, #f8f2ee 100%)',
        color: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px',
        gap: '18px',
        opacity: exiting ? 0 : 1,
        pointerEvents: exiting ? 'none' : 'auto',
        transition: 'opacity 0.34s ease',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#1d4ed8',
        }}
      >
        Rahul Dev Pradhan · Brand New Day
      </div>

      <div
        style={{
          fontFamily: 'var(--font-editorial)',
          fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
          fontWeight: 400,
          letterSpacing: '-0.02em',
          color: '#0f172a',
        }}
      >
        Backend <span style={{ fontStyle: 'italic', color: '#dc2626' }}>&amp;</span> Applied AI
      </div>

      <div
        style={{
          width: 'min(280px, 72vw)',
          height: '2px',
          background: 'rgba(15, 23, 42, 0.1)',
          borderRadius: '999px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.max(8, pct)}%`,
            background: 'linear-gradient(90deg, #1d4ed8, #dc2626)',
            transition: 'width 0.18s ease',
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '4px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: '#64748b' }}>
          {pct}%
        </span>
        <button
          type="button"
          onClick={() => {
            setExiting(true);
            window.setTimeout(onSkipToReader, 200);
          }}
          style={{
            background: 'none',
            border: '1px solid rgba(15, 23, 42, 0.16)',
            borderRadius: '999px',
            padding: '5px 12px',
            fontSize: '0.72rem',
            color: '#334155',
            cursor: 'pointer',
          }}
        >
          Open Reader View
        </button>
      </div>
    </div>
  );
}
