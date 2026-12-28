import { useState } from 'react';
import { ArrowDownRight, Cpu, ExternalLink, Flame, MapPin, Shield, Terminal } from 'lucide-react';
import { PROFILE } from '../data/githubData';
import { soundFx } from '../utils/soundFx';
import { DoomEmblem } from './DoomEmblem';

interface HeroSectionProps {
  incursionMode: boolean;
  onOpenTerminal: () => void;
}

type CoreView = 'avatar' | 'shield' | 'doom';

export function HeroSection({ incursionMode, onOpenTerminal }: HeroSectionProps) {
  const [coreView, setCoreView] = useState<CoreView>('avatar');

  const cycleCore = () => {
    soundFx.playPortalOpen();
    setCoreView((prev) => (prev === 'avatar' ? 'shield' : prev === 'shield' ? 'doom' : 'avatar'));
  };

  return (
    <section
      id="hero"
      className="citadel-container"
      style={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        paddingTop: '48px',
        paddingBottom: '64px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '48px',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {/* Left: Defeated-but-Unbroken Avengers Narrative */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                padding: '4px 10px',
                background: '#b91c1c',
                color: '#ffffff',
                textTransform: 'uppercase',
              }}
            >
              AVENGERS: DOOMSDAY
            </span>
            <span
              style={{
                fontFamily: 'var(--font-regal)',
                fontSize: '0.88rem',
                fontWeight: 800,
                letterSpacing: '0.16em',
                color: 'var(--accent-bright)',
                textTransform: 'uppercase',
              }}
            >
              {incursionMode
                ? 'FALLEN. BATTERED. STILL STANDING.'
                : 'DOOM CONQUERED EARTH-616 — WE REFUSE TO KNEEL'}
            </span>
          </div>

          <h1
            className="animate-glitch"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.3rem, 5.2vw, 4.1rem)',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              textShadow: '0 0 36px var(--accent-dim)',
            }}
          >
            {PROFILE.name}
          </h1>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.9rem, 1.5vw, 1.12rem)',
              color: 'var(--accent-bright)',
              letterSpacing: '0.06em',
            }}
          >
            &gt; {PROFILE.subtitle}
          </div>

          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '1.02rem',
              lineHeight: 1.7,
              maxWidth: '580px',
            }}
          >
            Hey, I&apos;m Rahul — a backend and GenAI engineer based in Bhubaneswar who loves building practical tools, AI agents, and playful web experiences like the 3D battleground above.{' '}
            {PROFILE.bio}
          </p>

          {/* Battlefield Status Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              padding: '10px 14px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              color: '#fca5a5',
            }}
          >
            <span>SHIELD: FRACTURED</span>
            <span>·</span>
            <span>STARK CORE: 14%</span>
            <span>·</span>
            <span style={{ color: 'var(--accent-bright)', fontWeight: 700 }}>WILL TO FIGHT: 100%</span>
          </div>

          {/* Telemetry Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <span className="hero-pill">
              <MapPin size={14} /> Earth-616 Ruins · {PROFILE.location}
            </span>
            <span className="hero-pill">
              <Cpu size={14} /> {PROFILE.publicRepos} Salvaged Artifacts
            </span>
          </div>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
            <a href="#arena" onClick={() => soundFx.playClick()} className="doom-btn">
              Play 3D Final Battle
            </a>
            <a href="#vault" onClick={() => soundFx.playClick()} className="doom-btn doom-btn-ghost">
              Browse All 25 Repos <ArrowDownRight size={16} />
            </a>
            <button onClick={onOpenTerminal} className="doom-btn doom-btn-ghost">
              <Terminal size={15} /> Terminal
            </button>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundFx.playClick()}
              className="doom-btn doom-btn-ghost"
            >
              GitHub <ExternalLink size={14} />
            </a>
          </div>
        </div>

        {/* Right: Interactive Clashing Centerpiece (Architect / Cracked Shield / Doom Mask) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 'min(360px, 82vw)',
              height: 'min(360px, 82vw)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {/* Outer Rotating Doom Arcane Ring */}
            <svg
              viewBox="0 0 300 300"
              className="animate-spin-slow"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <circle
                cx="150"
                cy="150"
                r="140"
                fill="none"
                stroke="var(--border-bright)"
                strokeWidth="1.5"
                strokeDasharray="18 10 4 10"
              />
              <circle
                cx="150"
                cy="150"
                r="122"
                fill="none"
                stroke="#ef4444"
                strokeWidth="1.2"
                strokeDasharray="10 12"
                opacity="0.6"
              />
            </svg>

            {/* Counter-Rotating Inner Fractured Ring */}
            <svg
              viewBox="0 0 300 300"
              className="animate-spin-rev"
              style={{ position: 'absolute', inset: '14px', width: 'calc(100% - 28px)', height: 'calc(100% - 28px)' }}
            >
              <polygon
                points="150,14 268,82 268,218 150,286 32,218 32,82"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeDasharray="28 14"
              />
            </svg>

            {/* Interactive Core */}
            <div
              onClick={cycleCore}
              title="Click to cycle: Architect -> Cracked Shield -> Doctor Doom"
              style={{
                position: 'relative',
                width: '62%',
                height: '62%',
                borderRadius: '50%',
                padding: '6px',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, var(--accent-bright), #ef4444 65%, var(--secondary))',
                boxShadow: '0 0 48px var(--accent-dim)',
                animation: 'float-slow 5s ease-in-out infinite',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {coreView === 'avatar' ? (
                <img
                  src={PROFILE.avatarUrl}
                  alt={PROFILE.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '50%',
                    border: '2px solid var(--bg-void)',
                    filter: 'contrast(1.1)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, #180c0d 0%, #030605 100%)',
                    display: 'grid',
                    placeItems: 'center',
                    border: '2px solid var(--border-bright)',
                  }}
                >
                  <DoomEmblem
                    size={145}
                    incursionMode={incursionMode}
                    crackedShield={coreView === 'shield'}
                  />
                </div>
              )}
            </div>

            {/* HUD Corner Tag */}
            <div
              className="doom-panel"
              style={{
                position: 'absolute',
                bottom: '4px',
                right: '0',
                padding: '8px 14px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: coreView === 'shield' ? '#fca5a5' : 'var(--accent-bright)',
              }}
            >
              {coreView === 'shield'
                ? 'SHIELD CRACKED // UNBROKEN'
                : coreView === 'doom'
                ? 'DOCTOR DOOM // INCURSION'
                : `ARCHITECT: @${PROFILE.login}`}
            </div>
          </div>

          <button
            onClick={cycleCore}
            className="doom-btn doom-btn-ghost"
            style={{ padding: '8px 16px', fontSize: '0.74rem' }}
          >
            {coreView === 'avatar' ? <Shield size={14} /> : <Flame size={14} />}
            {coreView === 'avatar'
              ? 'Inspect Cracked Shield'
              : coreView === 'shield'
              ? 'Face Doctor Doom'
              : 'Show Architect'}
          </button>
        </div>
      </div>

      <style>{`
        .hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border);
        }
      `}</style>
    </section>
  );
}
