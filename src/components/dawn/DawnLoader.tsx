import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

interface DawnLoaderProps {
  onChooseRoute: (route: 'scenic' | 'work') => void;
}

/**
 * Editorial warm porcelain entry screen inspired by designeryash.com's calm dual-route loader:
 * Visitors pick "Get straight to work" (instant crisp editorial portfolio) or
 * "Take the scenic route" (60 FPS sunlit 3D Brand New Day rooftop skyline journey).
 */
export function DawnLoader({ onChooseRoute }: DawnLoaderProps) {
  const { progress } = useProgress();
  const [visualPct, setVisualPct] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      const ease = 1 - Math.pow(1 - Math.min(1, elapsed / 1100), 3);
      const target = Math.max(Math.round(ease * 100), Math.round(progress));
      setVisualPct((prev) => (target > prev ? Math.min(100, target) : prev));
      if (elapsed < 1200) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  const choose = (route: 'scenic' | 'work') => {
    setExiting(true);
    window.setTimeout(() => onChooseRoute(route), 340);
  };

  return (
    <div
      role="dialog"
      aria-label="Welcome — Choose your way in"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 140,
        background: '#efe7e1',
        color: '#161a22',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px',
        overflow: 'hidden',
        opacity: exiting ? 0 : 1,
        pointerEvents: exiting ? 'none' : 'auto',
        transition: 'opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Subtle sweeping sunlit crimson & cobalt tension silk arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.42,
          pointerEvents: 'none',
        }}
      >
        <path
          d="M -40 160 Q 560 440 1480 120"
          fill="none"
          stroke="#c92434"
          strokeWidth="1.2"
          opacity="0.35"
        />
        <path
          d="M -60 720 Q 720 340 1500 680"
          fill="none"
          stroke="#1b4587"
          strokeWidth="1.2"
          opacity="0.32"
        />
        <path
          d="M 180 -40 Q 680 480 1260 940"
          fill="none"
          stroke="#161a22"
          strokeWidth="0.7"
          opacity="0.12"
        />
      </svg>

      {/* Top minimal wordmark */}
      <div
        style={{
          position: 'absolute',
          top: '28px',
          left: 'clamp(20px, 4vw, 48px)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#525967',
        }}
      >
        Rahul Dev Pradhan <span style={{ color: '#c92434' }}>·</span> Brand New Day
      </div>

      {/* Soft ambient dawn light glow (seamless edge-free fade) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 52% 48% at 50% 50%, rgba(255, 220, 174, 0.48) 0%, rgba(201, 36, 52, 0.08) 38%, rgba(27, 69, 135, 0.03) 56%, rgba(239, 231, 225, 0) 72%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', textAlign: 'center', maxWidth: '1080px', width: '100%' }}>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.86rem',
            letterSpacing: '0.02em',
            color: '#525967',
            marginBottom: '22px',
          }}
        >
          Choose your way in.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: '12px 26px',
          }}
        >
          <button
            type="button"
            onClick={() => choose('work')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: '1px solid transparent',
              padding: '4px 2px',
              cursor: 'pointer',
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
              fontWeight: 400,
              color: '#161a22',
              lineHeight: 1.08,
              whiteSpace: 'nowrap',
              transition: 'color 0.22s ease, border-color 0.22s ease, transform 0.22s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#1b4587';
              e.currentTarget.style.borderBottomColor = '#1b4587';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#161a22';
              e.currentTarget.style.borderBottomColor = 'transparent';
            }}
          >
            Get straight to work
          </button>

          <span
            style={{
              fontFamily: 'var(--font-editorial)',
              fontStyle: 'italic',
              fontSize: 'clamp(1.3rem, 2.5vw, 1.9rem)',
              color: '#7c726b',
            }}
          >
            or
          </span>

          <button
            type="button"
            onClick={() => choose('scenic')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: '1px solid rgba(201, 36, 52, 0.35)',
              padding: '4px 2px',
              cursor: 'pointer',
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
              fontWeight: 400,
              color: '#161a22',
              lineHeight: 1.08,
              whiteSpace: 'nowrap',
              transition: 'color 0.22s ease, border-color 0.22s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#c92434';
              e.currentTarget.style.borderBottomColor = '#c92434';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#161a22';
              e.currentTarget.style.borderBottomColor = 'rgba(201, 36, 52, 0.35)';
            }}
          >
            Take the scenic route
          </button>
        </div>
      </div>

      {/* Calm percentage footer */}
      <div
        style={{
          position: 'absolute',
          bottom: '28px',
          left: 'clamp(20px, 4vw, 48px)',
          right: 'clamp(20px, 4vw, 48px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.14em',
          color: '#6b6763',
        }}
      >
        <span>60 FPS · ORIGINAL CC0 3D</span>
        <span>{visualPct}%</span>
      </div>
    </div>
  );
}
