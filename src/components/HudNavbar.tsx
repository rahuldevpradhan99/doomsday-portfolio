import { useEffect, useState } from 'react';
import { Flame, Shield, Terminal, Volume2, VolumeX } from 'lucide-react';
import { soundFx } from '../utils/soundFx';
import { DoomEmblem } from './DoomEmblem';

interface HudNavbarProps {
  incursionMode: boolean;
  onToggleIncursion: () => void;
  onOpenTerminal: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  repoCount: number;
}

export function HudNavbar({
  incursionMode,
  onToggleIncursion,
  onOpenTerminal,
  sfxEnabled,
  onToggleSfx,
  repoCount,
}: HudNavbarProps) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const navItems = [
    { label: '3D Battle', href: '#arena' },
    { label: 'About', href: '#hero' },
    { label: 'Relics', href: '#arsenal' },
    { label: `Vault (${repoCount})`, href: '#vault' },
    { label: 'War Log', href: '#dossier' },
    { label: 'Connect', href: '#contact' },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--bg-panel)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div
        className="citadel-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '70px',
          gap: '16px',
        }}
      >
        {/* Brand */}
        <a
          href="#hero"
          onClick={() => soundFx.playClick()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: 'var(--text-primary)',
          }}
        >
          <DoomEmblem size={38} incursionMode={incursionMode} crackedShield={incursionMode} />
          <div>
            <div
              style={{
                fontFamily: 'var(--font-regal)',
                fontWeight: 800,
                fontSize: '0.96rem',
                letterSpacing: '0.12em',
              }}
            >
              AVENGERS: <span style={{ color: 'var(--accent-bright)' }}>DOOMSDAY</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.62rem',
                color: 'var(--text-muted)',
                letterSpacing: '0.1em',
              }}
            >
              {incursionMode ? 'LAST STAND // NEVER SURRENDER' : 'DOOM ASCENDANT // SHIELD CRACKED'} · {timeStr}
            </div>
          </div>
        </a>

        {/* Nav Links */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
          }}
          className="hud-nav-links"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => soundFx.playClick()}
              onMouseEnter={() => soundFx.playHover()}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
              }}
              onMouseOver={(e) => (e.currentTarget.style.color = 'var(--accent-bright)')}
              onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onOpenTerminal}
            title="Open Resistance Terminal (Cmd+K)"
            className="doom-btn doom-btn-ghost"
            style={{ padding: '7px 12px', fontSize: '0.74rem' }}
          >
            <Terminal size={14} />
            <span className="hide-sm">CMD+K</span>
          </button>

          <button
            onClick={onToggleIncursion}
            title="Switch between Doom's Reign and Avengers' Last Stand"
            className="doom-btn"
            style={{
              padding: '7px 12px',
              fontSize: '0.74rem',
              background: incursionMode ? 'rgba(239, 68, 68, 0.25)' : 'var(--accent-dim)',
            }}
          >
            {incursionMode ? <Shield size={14} /> : <Flame size={14} />}
            <span className="hide-sm">{incursionMode ? "Doom's Reign" : 'Last Stand'}</span>
          </button>

          <button
            onClick={onToggleSfx}
            title={sfxEnabled ? 'Mute Tactical SFX' : 'Enable Tactical SFX'}
            className="doom-btn doom-btn-ghost"
            style={{ padding: '7px 10px' }}
            aria-label="Toggle Sound Effects"
          >
            {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .hud-nav-links { display: none !important; }
        }
        @media (max-width: 560px) {
          .hide-sm { display: none; }
        }
      `}</style>
    </header>
  );
}
