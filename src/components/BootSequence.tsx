import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { DoomEmblem } from './DoomEmblem';

interface BootSequenceProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  'BATTLEWORLD SECTOR 01 // AVENGERS DEFENSES BREACHED',
  'DOCTOR DOOM ASCENDANT — EARTH-616 IN RUINS',
  'VIBRANIUM SHIELD: FRACTURED | STARK ARMOR: CRITICAL',
  'YET ONE SIGNAL REFUSES TO SURRENDER: @rahuldevpradhan99',
  'WE ARE DOWN. WE ARE NOT OUT. INITIALIZING LAST STAND...',
];

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    const timers: number[] = [];
    BOOT_LINES.forEach((_, idx) => {
      if (idx === 0) return;
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(idx + 1);
        }, idx * 280)
      );
    });
    timers.push(
      window.setTimeout(() => {
        onComplete();
      }, 1750)
    );
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'radial-gradient(circle at center, #110b0b 0%, #020403 75%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        className="doom-panel"
        style={{
          maxWidth: '660px',
          width: '100%',
          padding: '32px',
          borderColor: 'var(--border-bright)',
          boxShadow: '0 0 70px rgba(16, 185, 129, 0.25)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '22px',
            borderBottom: '1px solid var(--border)',
            paddingBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <DoomEmblem size={44} crackedShield />
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.66rem',
                  letterSpacing: '0.22em',
                  color: '#fff',
                  background: '#b91c1c',
                  padding: '2px 8px',
                  width: 'fit-content',
                  fontWeight: 700,
                }}
              >
                AVENGERS: DOOMSDAY // FALLEN BUT UNBROKEN
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-regal)',
                  fontSize: '1.12rem',
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  color: 'var(--text-primary)',
                  marginTop: '4px',
                }}
              >
                DOOM vs. <span style={{ color: '#ef4444' }}>THE RESISTANCE</span>
              </div>
            </div>
          </div>
          <button
            onClick={onComplete}
            className="doom-btn doom-btn-ghost"
            style={{ padding: '6px 12px', fontSize: '0.72rem' }}
          >
            Skip Intro
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
          {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
            <div
              key={line}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: i === visibleLines - 1 ? 'var(--accent-bright)' : 'var(--text-secondary)',
              }}
            >
              <Flame size={14} style={{ flexShrink: 0, color: i >= 2 ? '#ef4444' : 'var(--accent)' }} />
              <span>{line}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: '24px',
            height: '4px',
            background: 'rgba(255,255,255,0.06)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${(visibleLines / BOOT_LINES.length) * 100}%`,
              background: 'linear-gradient(90deg, var(--accent-bright), #ef4444)',
              boxShadow: '0 0 12px var(--accent-glow)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>
    </div>
  );
}
