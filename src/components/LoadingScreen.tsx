import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export function LoadingScreen({ label = 'Initializing Throne Hall' }: { label?: string }) {
  const { active, progress } = useProgress();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) {
      const t = window.setTimeout(() => setHidden(true), 520);
      return () => clearTimeout(t);
    }
    // Failsafe if textures load from cache synchronously with active=false
    const fallback = window.setTimeout(() => setHidden(true), 2400);
    return () => clearTimeout(fallback);
  }, [active, progress]);

  if (hidden) return null;

  const pct = Math.min(100, Math.round(progress));
  const fadingOut = !active && progress >= 100;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        background: '#090a0c',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '18px',
        padding: '24px',
        opacity: fadingOut ? 0 : 1,
        pointerEvents: fadingOut ? 'none' : 'auto',
        transition: 'opacity 0.5s ease',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.72rem',
          letterSpacing: '0.28em',
          color: 'var(--ember-bright)',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'var(--text-bone)',
        }}
      >
        Rahul Dev Pradhan
      </div>
      <div
        style={{
          width: 'min(320px, 78vw)',
          height: '2px',
          background: 'rgba(255,255,255,0.08)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.max(8, pct)}%`,
            background: 'linear-gradient(90deg, var(--ember), var(--cold-green))',
            transition: 'width 0.25s ease',
          }}
        />
      </div>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.7rem',
          color: 'var(--text-smoke)',
          letterSpacing: '0.14em',
        }}
      >
        {pct}% · Loading CC0 HDRI &amp; PBR Assets
      </div>
    </div>
  );
}
