import { ArrowDown, ArrowUp, ExternalLink, Layers } from 'lucide-react';
import { ALL_REPOS_URL, PROJECT_SLOTS } from '../data/projectsPlaceholder';
import { StopId } from '../scene/cameraPath';

import { SceneMode } from './HeroOverlay';

interface ProjectsOverlayProps {
  scrollProgress: number;
  sceneMode?: SceneMode;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  onJumpToStop: (id: StopId) => void;
}

/**
 * Compact holographic dossier bar anchored at Stop 04 (Ritual Dais / War-Table),
 * leaving the 3D holographic cards unobstructed above it.
 */
export function ProjectsOverlay({
  scrollProgress,
  sceneMode = 'throne',
  selectedProjectId,
  onSelectProject,
  onJumpToStop,
}: ProjectsOverlayProps) {
  const dist = Math.abs(scrollProgress - 0.75);
  const visibility = Math.max(0, Math.min(1, 1 - (dist - 0.06) / 0.085));
  if (visibility <= 0.01) return null;

  const active = PROJECT_SLOTS.find((p) => p.id === selectedProjectId) ?? PROJECT_SLOTS[0];
  const shiftY = (1 - visibility) * 20;

  return (
    <section
      aria-label="Projects War-Table"
      className="projects-panel-shell"
      style={{
        position: 'fixed',
        left: 'clamp(16px, 4vw, 48px)',
        bottom: 'clamp(36px, 8vh, 72px)',
        zIndex: 16,
        width: 'min(540px, calc(100vw - 220px))',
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
          padding: 'clamp(16px, 2.2vw, 22px)',
          boxShadow: '0 18px 48px rgba(0, 0, 0, 0.65)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.64rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--ember-bright)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <Layers size={12} /> {sceneMode === 'throne' ? '04 // Ritual Dais' : '04 // Holographic War-Table'}
          </span>
          <a
            href={ALL_REPOS_URL}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--cold-green)', textDecoration: 'none' }}
          >
            All 25 Repos ↗
          </a>
        </div>

        {/* 4 Slot selector buttons synced with the 4 floating 3D panels */}
        <div role="tablist" aria-label="Select project slot" style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
          {PROJECT_SLOTS.map((p) => {
            const isSel = p.id === active.id;
            return (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={isSel}
                onClick={() => onSelectProject(p.id)}
                style={{
                  flex: 1,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  padding: '6px 4px',
                  background: isSel ? 'rgba(232, 100, 32, 0.24)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${isSel ? 'var(--ember-bright)' : 'rgba(180,190,200,0.2)'}`,
                  color: isSel ? '#fff' : 'var(--text-ash)',
                  cursor: 'pointer',
                }}
              >
                {p.slot}
              </button>
            );
          })}
        </div>

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.64rem',
            letterSpacing: '0.12em',
            color: 'var(--cold-green)',
            textTransform: 'uppercase',
            marginBottom: '3px',
          }}
        >
          {active.language}
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.35rem, 2.3vw, 1.85rem)',
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: '#f2f4f6',
            wordBreak: 'break-word',
          }}
        >
          {active.name}
        </h2>
        <p style={{ marginTop: '6px', fontSize: '0.84rem', lineHeight: 1.55, color: '#cfd6dd', fontWeight: 300 }}>
          {active.description}
        </p>

        <div
          style={{
            marginTop: '12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '9px',
          }}
        >
          <a
            href={active.link}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              background: 'rgba(59, 232, 160, 0.14)',
              border: '1px solid rgba(59, 232, 160, 0.55)',
              color: 'var(--cold-green)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.1em',
              textDecoration: 'none',
              textTransform: 'uppercase',
            }}
          >
            <ExternalLink size={12} /> {active.linkLabel}
          </a>
          <button
            type="button"
            onClick={() => onJumpToStop('contact')}
            className="hero-btn-primary"
            style={{ padding: '7px 13px', fontSize: '0.68rem' }}
          >
            <ArrowDown size={13} /> Next: Contact
          </button>
          <button
            type="button"
            onClick={() => onJumpToStop('skills')}
            className="hero-btn-ghost"
            style={{ padding: '7px 12px', fontSize: '0.68rem' }}
          >
            <ArrowUp size={13} /> Skills
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .projects-panel-shell {
            left: 16px !important;
            width: calc(100vw - 32px) !important;
            bottom: 24px !important;
          }
        }
      `}</style>
    </section>
  );
}
