import { ArrowDown, ArrowUp, Cpu } from 'lucide-react';
import { SKILL_CORES, SkillCoreSpec, SUPPORTING_STACK } from '../data/skillsData';
import { StopId } from '../scene/cameraPath';

import { SceneMode } from './HeroOverlay';

interface SkillsOverlayProps {
  scrollProgress: number;
  sceneMode?: SceneMode;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  onJumpToStop: (id: StopId) => void;
}

/**
 * Readable Skills panel anchored on the LEFT edge of Stop 03 (Stasis Vault II / Energy Core Array),
 * leaving the 5-pod 3D gallery cleanly unobstructed on the right/center.
 */
export function SkillsOverlay({
  scrollProgress,
  sceneMode = 'throne',
  selectedSkillId,
  onSelectSkill,
  onJumpToStop,
}: SkillsOverlayProps) {
  const dist = Math.abs(scrollProgress - 0.5);
  const visibility = Math.max(0, Math.min(1, 1 - (dist - 0.06) / 0.085));
  if (visibility <= 0.01) return null;

  const activeSkill = SKILL_CORES.find((s) => s.id === selectedSkillId) ?? SKILL_CORES[2];
  const shiftY = (1 - visibility) * 20;

  return (
    <section
      aria-label="Core Technical Skills"
      className="skills-panel-shell"
      style={{
        position: 'fixed',
        left: 'clamp(16px, 3.8vw, 48px)',
        bottom: 'clamp(44px, 11vh, 96px)',
        zIndex: 16,
        width: 'min(410px, calc(100vw - 32px))',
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
          borderTop: '2px solid var(--cold-green)',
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
            gap: '8px',
            marginBottom: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.64rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--cold-green)',
          }}
        >
          <Cpu size={12} /> {sceneMode === 'throne' ? '03 // Stasis Vault II' : '03 // Energy Core Array'}
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.55rem, 2.6vw, 2.05rem)',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-bone)',
            lineHeight: 1.06,
          }}
        >
          Core Stack
        </h2>

        {/* Interactive 5-Core Selector synced with 3D pedestals */}
        <div
          role="tablist"
          aria-label="Select energy core"
          style={{
            marginTop: '12px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
          }}
        >
          {SKILL_CORES.map((core) => {
            const active = core.id === activeSkill.id;
            return (
              <button
                key={core.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectSkill(core.id)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.66rem',
                  letterSpacing: '0.06em',
                  padding: '6px 9px',
                  background: active ? 'rgba(232, 100, 32, 0.22)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${active ? 'var(--ember-bright)' : 'rgba(180, 190, 200, 0.2)'}`,
                  color: active ? '#fff' : 'var(--text-ash)',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
              >
                {core.name}
              </button>
            );
          })}
        </div>

        {/* Selected core readout */}
        <div
          style={{
            marginTop: '14px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(180, 190, 200, 0.14)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.64rem',
              letterSpacing: '0.14em',
              color: 'var(--ember-bright)',
              textTransform: 'uppercase',
            }}
          >
            {activeSkill.category}
          </div>
          <div style={{ fontSize: '0.96rem', fontWeight: 600, color: '#fff', marginTop: '3px' }}>
            {activeSkill.name}
          </div>
          <p style={{ marginTop: '5px', fontSize: '0.84rem', lineHeight: 1.55, color: '#d0d6dc', fontWeight: 300 }}>
            {activeSkill.summary}
          </p>
          <ul
            style={{
              marginTop: '9px',
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              color: 'var(--text-ash)',
            }}
          >
            {activeSkill.details.map((d) => (
              <li key={d}>
                <span style={{ color: 'var(--cold-green)', marginRight: '6px' }}>+</span>
                {d}
              </li>
            ))}
          </ul>
        </div>

        {/* Supporting stack footer */}
        <div
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(180, 190, 200, 0.12)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.63rem',
            color: 'var(--text-smoke)',
            lineHeight: 1.55,
          }}
        >
          ALSO: {SUPPORTING_STACK.join(' · ')}
        </div>

        {/* Section nav */}
        <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            onClick={() => onJumpToStop('projects')}
            className="hero-btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.68rem' }}
          >
            <ArrowDown size={13} /> Next: Projects
          </button>
          <button
            type="button"
            onClick={() => onJumpToStop('about')}
            className="hero-btn-ghost"
            style={{ padding: '8px 13px', fontSize: '0.68rem' }}
          >
            <ArrowUp size={13} /> About
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .skills-panel-shell {
            left: 16px !important;
            width: calc(100vw - 32px) !important;
            bottom: 24px !important;
          }
        }
      `}</style>
    </section>
  );
}
