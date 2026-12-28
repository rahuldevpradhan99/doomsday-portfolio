import { ArrowDown, ArrowUp, MapPin, Terminal, Server, Sparkles } from 'lucide-react';
import { StopId } from '../scene/cameraPath';

import { SceneMode } from './HeroOverlay';

interface AboutOverlayProps {
  scrollProgress: number;
  sceneMode?: SceneMode;
  onJumpToStop: (id: StopId) => void;
}

/**
 * Readable editorial About panel anchored to Stop 02 (Stasis Vault I / Ruined Command Post).
 * Positioned on the right/lower-center band so the 3D relic pods / bunker on the left stay unobstructed.
 */
export function AboutOverlay({ scrollProgress, sceneMode = 'throne', onJumpToStop }: AboutOverlayProps) {
  // Smooth bell curve peaking right at progress = 0.25
  const dist = Math.abs(scrollProgress - 0.25);
  const visibility = Math.max(0, Math.min(1, 1 - (dist - 0.06) / 0.085));
  if (visibility <= 0.01) return null;

  const shiftY = (1 - visibility) * 20;

  return (
    <section
      aria-label="About Rahul Dev Pradhan"
      className="about-panel-shell"
      style={{
        position: 'fixed',
        right: 'clamp(16px, 15.5vw, 200px)',
        bottom: 'clamp(36px, 9vh, 88px)',
        zIndex: 16,
        width: 'min(420px, calc(100vw - 230px))',
        opacity: visibility,
        transform: `translateY(${shiftY}px)`,
        pointerEvents: visibility > 0.35 ? 'auto' : 'none',
        transition: 'opacity 0.12s linear, transform 0.12s linear',
      }}
    >
      <div
        style={{
          background: 'rgba(10, 12, 15, 0.82)',
          border: '1px solid rgba(190, 200, 210, 0.22)',
          borderTop: '2px solid var(--ember)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          padding: 'clamp(18px, 2.4vw, 24px)',
          boxShadow: '0 18px 48px rgba(0, 0, 0, 0.65)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '6px',
            marginBottom: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.64rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--ember-bright)',
          }}
        >
          <span>{sceneMode === 'throne' ? '02 // Stasis Vault I' : '02 // Command Post'}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-smoke)' }}>
            <MapPin size={11} /> Bhubaneswar, IN
          </span>
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.55rem, 2.6vw, 2.1rem)',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-bone)',
            lineHeight: 1.06,
          }}
        >
          About Rahul
        </h2>

        <p
          style={{
            marginTop: '9px',
            fontSize: '0.88rem',
            lineHeight: 1.6,
            color: '#d2d8de',
            fontWeight: 300,
          }}
        >
          Associate Product Engineer with <strong style={{ color: '#fff', fontWeight: 500 }}>3+ years of IT experience</strong> building enterprise healthcare workflows, full-stack products, and developer tools — now focusing deep on <strong style={{ color: '#fff', fontWeight: 500 }}>backend architecture and applied AI engineering</strong>.
        </p>

        {/* Three compact grounded capability rows */}
        <div
          style={{
            marginTop: '13px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(180, 190, 200, 0.14)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '0.79rem', color: 'var(--text-ash)', lineHeight: 1.45 }}>
            <Server size={14} style={{ color: 'var(--ember-bright)', flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong style={{ color: 'var(--text-bone)', fontWeight: 500 }}>Backend:</strong> Java/Spring Boot, Python/FastAPI, REST APIs &amp; microservices
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '0.79rem', color: 'var(--text-ash)', lineHeight: 1.45 }}>
            <Sparkles size={14} style={{ color: 'var(--cold-green)', flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong style={{ color: 'var(--text-bone)', fontWeight: 500 }}>AI Focus:</strong> LLMs, RAG, LangChain, AI agents &amp; structured outputs
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '0.79rem', color: 'var(--text-ash)', lineHeight: 1.45 }}>
            <Terminal size={14} style={{ color: 'var(--ember-bright)', flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong style={{ color: 'var(--text-bone)', fontWeight: 500 }}>Approach:</strong> Calm debugging, clean contracts &amp; practical automation
            </span>
          </div>
        </div>

        {/* Section navigation */}
        <div style={{ marginTop: '15px', display: 'flex', flexWrap: 'wrap', gap: '9px' }}>
          <button
            type="button"
            onClick={() => onJumpToStop('skills')}
            className="hero-btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.68rem' }}
          >
            <ArrowDown size={13} /> Next: Skills
          </button>
          <button
            type="button"
            onClick={() => onJumpToStop('hero')}
            className="hero-btn-ghost"
            style={{ padding: '8px 13px', fontSize: '0.68rem' }}
          >
            <ArrowUp size={13} /> Hero
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .about-panel-shell {
            right: 16px !important;
            width: calc(100vw - 32px) !important;
            bottom: 24px !important;
          }
        }
      `}</style>
    </section>
  );
}
