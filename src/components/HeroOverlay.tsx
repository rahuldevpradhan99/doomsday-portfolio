import { useState } from 'react';
import { ArrowDown, Box, Crown, FileText, Gauge, Play, Volume2, VolumeX, X } from 'lucide-react';
import { CAMERA_STOPS, StopId } from '../scene/cameraPath';

export type SceneMode = 'dawn' | 'work' | 'throne' | 'battlefield' | 'video';

interface HeroOverlayProps {
  scrollProgress: number;
  sceneMode: SceneMode;
  onCycleSceneMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  mobileLite: boolean;
  onToggleLite: () => void;
  onJumpToStop: (id: StopId) => void;
}

export function HeroOverlay({
  scrollProgress,
  sceneMode,
  onCycleSceneMode,
  soundEnabled,
  onToggleSound,
  mobileLite,
  onToggleLite,
  onJumpToStop,
}: HeroOverlayProps) {
  const [creditsOpen, setCreditsOpen] = useState(false);

  // Smoothly fade the hero name/copy out as the camera begins flying forward
  const heroFade = Math.max(0, Math.min(1, 1 - scrollProgress / 0.14));
  const heroOffsetY = Math.min(36, scrollProgress * 220);

  return (
    <>
      {/* Accessible keyboard skip-to-content menu */}
      <nav aria-label="Skip to section" className="skip-menu">
        {CAMERA_STOPS.map((stop) => (
          <a
            key={stop.id}
            href={`#stop-${stop.id}`}
            onClick={(e) => {
              e.preventDefault();
              onJumpToStop(stop.id);
            }}
          >
            {stop.label}
          </a>
        ))}
      </nav>

      {/* Soft readability scrim — clean bottom glow in throne/video modes so stained-glass light shines through */}
      <div
        className={sceneMode === 'battlefield' ? 'hero-readability-scrim' : 'hero-readability-scrim hero-readability-scrim-soft'}
        style={{ opacity: sceneMode === 'battlefield' ? 0.45 + heroFade * 0.55 : heroFade * 0.72 }}
      />

      {/* Top minimal utility HUD */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          padding: '20px clamp(16px, 4vw, 44px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => onJumpToStop('hero')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            pointerEvents: 'auto',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: 'var(--cold-green)',
              boxShadow: '0 0 10px var(--cold-green)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.2em',
              color: 'var(--text-bone)',
              textTransform: 'uppercase',
            }}
          >
            Rahul <span className="hide-sm" style={{ color: 'var(--text-smoke)' }}>// Backend &amp; AI</span>
          </span>
        </button>

        <nav
          aria-label="Scene Controls"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={onCycleSceneMode}
            className="hud-pill"
            data-active={sceneMode === 'throne'}
            title="Cycle: Brand New Day -> Throne Hall -> Battlefield -> Video BG"
            aria-label="Cycle background scene mode"
          >
            {sceneMode === 'dawn' ? <Crown size={13} /> : sceneMode === 'throne' ? <Crown size={13} /> : sceneMode === 'battlefield' ? <Box size={13} /> : <Play size={13} />}
            <span className="hide-sm">
              {sceneMode === 'dawn' ? 'Brand New Day' : sceneMode === 'throne' ? 'Throne Hall' : sceneMode === 'battlefield' ? 'Battlefield' : 'Video BG'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="hud-pill"
            data-active={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="hide-sm">{soundEnabled ? 'Audio On' : 'Muted'}</span>
          </button>

          {sceneMode !== 'video' && (
            <button
              type="button"
              onClick={onToggleLite}
              className="hud-pill"
              data-active={mobileLite}
              aria-label="Toggle lighter rendering mode"
            >
              <Gauge size={13} />
              <span className="hide-sm">{mobileLite ? 'Lite Mode' : 'Full Quality'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            className="hud-pill"
            aria-label="View CC0 asset credits"
          >
            <FileText size={13} />
            <span className="hide-sm">CC0 Credits</span>
          </button>
        </nav>
      </header>

      {/* Main Hero Typography rising through the smoke (fades cleanly on scroll) */}
      <div
        id="hero-content"
        aria-hidden={heroFade < 0.05}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 clamp(20px, 5vw, 64px) clamp(44px, 7vh, 84px)',
          pointerEvents: 'none',
          opacity: heroFade,
          transform: `translateY(-${heroOffsetY}px)`,
          transition: 'opacity 0.08s linear',
        }}
      >
        <div
          className="hero-rise-1"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(0.68rem, 1.1vw, 0.78rem)',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: 'var(--ember-bright)',
            textShadow: '0 2px 18px rgba(0, 0, 0, 0.9)',
          }}
        >
          <span style={{ width: '24px', height: '1px', background: 'var(--ember)' }} />
          Software Engineer · Backend &amp; AI
          <span style={{ width: '24px', height: '1px', background: 'var(--ember)' }} />
        </div>

        <h1
          className="hero-rise-2"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(3.2rem, 10.5vw, 7.6rem)',
            fontWeight: 600,
            lineHeight: 0.92,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#f2f4f6',
            textShadow: '0 6px 36px rgba(0, 0, 0, 0.85), 0 0 60px rgba(232, 100, 32, 0.16)',
            paddingLeft: '0.18em',
          }}
        >
          Rahul
        </h1>

        <p
          className="hero-rise-3"
          style={{
            marginTop: '14px',
            maxWidth: '560px',
            fontSize: 'clamp(0.92rem, 1.45vw, 1.08rem)',
            fontWeight: 300,
            lineHeight: 1.6,
            color: '#d4dae0',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.95)',
          }}
        >
          Building resilient backend architectures and practical AI systems when everything around them is burning.
        </p>

        <div
          className="hero-rise-4"
          style={{
            marginTop: '26px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '12px',
            pointerEvents: heroFade > 0.25 ? 'auto' : 'none',
          }}
        >
          <button
            type="button"
            className="hero-btn-primary"
            onClick={() => onJumpToStop('about')}
          >
            <ArrowDown size={14} /> Scroll to Enter
          </button>
          <a
            href="https://github.com/rahuldevpradhan99"
            target="_blank"
            rel="noreferrer"
            className="hero-btn-ghost"
          >
            GitHub
          </a>
        </div>
      </div>

      {/* Discrete CC0 License Credits Modal */}
      {creditsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CC0 Asset Licenses"
          onClick={() => setCreditsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(5, 6, 8, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              width: '100%',
              background: '#111317',
              border: '1px solid var(--border-steel-strong)',
              padding: '24px 26px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                CC0 Asset Licenses
              </h2>
              <button
                type="button"
                onClick={() => setCreditsOpen(false)}
                className="hud-pill"
                style={{ padding: '5px 8px' }}
                aria-label="Close credits"
              >
                <X size={14} />
              </button>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-ash)', lineHeight: 1.6, marginBottom: '14px' }}>
              Photographic HDRI &amp; PBR textures from{' '}
              <a href="https://polyhaven.com/license" target="_blank" rel="noreferrer" style={{ color: 'var(--cold-green)' }}>
                Poly Haven (CC0 1.0)
              </a>
              . Sculpted 3D throne, gargoyle, sovereign, and stasis trophy GLB models from{' '}
              <a href="https://github.com/mintdotgg/free-3d-models" target="_blank" rel="noreferrer" style={{ color: 'var(--cold-green)' }}>
                Mint Free 3D Models (CC0 1.0)
              </a>
              . All cathedral architecture, terrain, shaders, and UI panels are original designs.
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-bone)' }}>
              <li>• approaching_storm_1k.hdr — HDRI Environment (CC0)</li>
              <li>• burned_ground / cracked_concrete / rusty_metal / dark_rock — PBR (CC0)</li>
              <li>• 13 sculpted GLB models in public/assets/models/ (CC0, listed in LICENSES.md)</li>
            </ul>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-smoke)', lineHeight: 1.55, marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-steel)' }}>
              Optional Video BG streams use official online YouTube embeds (not downloaded or re-hosted):{' '}
              <a href="https://www.youtube.com/watch?v=0KlHJeAAOck" target="_blank" rel="noreferrer" style={{ color: 'var(--cold-green)' }}>
                Throne Room
              </a>
              {' · '}
              <a href="https://www.youtube.com/watch?v=p4O1bYVXQYo" target="_blank" rel="noreferrer" style={{ color: 'var(--cold-green)' }}>
                Collection Vault
              </a>
              {' · '}
              <a href="https://www.youtube.com/watch?v=f17J3AXVK5w" target="_blank" rel="noreferrer" style={{ color: 'var(--cold-green)' }}>
                Doomsday Teaser
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </>
  );
}
