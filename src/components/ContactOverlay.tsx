import { FormEvent, useState } from 'react';
import { ArrowUp, Check, Copy, ExternalLink, Mail, Radio, Send } from 'lucide-react';
import { StopId } from '../scene/cameraPath';

import { SceneMode } from './HeroOverlay';

interface ContactOverlayProps {
  scrollProgress: number;
  sceneMode?: SceneMode;
  onPulseBeacon: () => void;
  onJumpToStop: (id: StopId) => void;
}

const EMAIL = 'rahuldevpradhan99@gmail.com';
const GITHUB_URL = 'https://github.com/rahuldevpradhan99';

/**
 * Readable Contact panel anchored at Stop 05 (Sovereign Throne / Signal Beacon),
 * leaving the hooded monarch's masked face or beacon beam clearly visible beside it.
 */
export function ContactOverlay({ scrollProgress, sceneMode = 'throne', onPulseBeacon, onJumpToStop }: ContactOverlayProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const visibility = Math.max(0, Math.min(1, (scrollProgress - 0.85) / 0.1));
  if (visibility <= 0.01) return null;

  const shiftY = (1 - visibility) * 20;

  const handleCopy = () => {
    navigator.clipboard.writeText(EMAIL).catch(() => {});
    setCopied(true);
    onPulseBeacon();
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onPulseBeacon();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(message || 'Hi Rahul, I saw your 3D portfolio and wanted to connect.');
    window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`, '_blank');
    setSent(true);
    window.setTimeout(() => setSent(false), 3000);
  };

  return (
    <section
      aria-label="Contact Rahul Dev Pradhan"
      className="contact-panel-shell"
      style={{
        position: 'fixed',
        left: 'clamp(16px, 4vw, 48px)',
        bottom: 'clamp(34px, 7.5vh, 72px)',
        zIndex: 16,
        width: 'min(420px, calc(100vw - 32px))',
        opacity: visibility,
        transform: `translateY(${shiftY}px)`,
        pointerEvents: visibility > 0.35 ? 'auto' : 'none',
        transition: 'opacity 0.12s linear, transform 0.12s linear',
      }}
    >
      <div
        style={{
          background: 'rgba(10, 12, 15, 0.84)',
          border: '1px solid rgba(190, 200, 210, 0.22)',
          borderTop: '2px solid var(--cold-green)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          padding: 'clamp(18px, 2.4vw, 24px)',
          boxShadow: '0 18px 48px rgba(0, 0, 0, 0.68)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            marginBottom: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.64rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--cold-green)',
          }}
        >
          <Radio size={12} /> {sceneMode === 'throne' ? '05 // Sovereign Throne' : '05 // Signal Beacon Active'}
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.55rem, 2.6vw, 2.05rem)',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#f2f4f6',
            lineHeight: 1.06,
          }}
        >
          Open a Channel
        </h2>

        <p style={{ marginTop: '7px', fontSize: '0.84rem', lineHeight: 1.55, color: '#cfd6dd', fontWeight: 300 }}>
          Open to backend engineering roles, applied AI projects, and interesting collaborations.
        </p>

        {/* Direct Email + Copy */}
        <div
          style={{
            marginTop: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '8px 10px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(180,190,200,0.18)',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              color: 'var(--text-bone)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <Mail size={13} style={{ color: 'var(--cold-green)', flexShrink: 0 }} />
            {EMAIL}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="hud-pill"
            style={{ padding: '4px 8px', fontSize: '0.62rem', flexShrink: 0 }}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Compact signal transmission form */}
        <form onSubmit={handleSubmit} style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="text"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(180,190,200,0.2)',
              color: '#f2f4f6',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              outline: 'none',
            }}
          />
          <textarea
            rows={2}
            required
            placeholder="Brief message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(180,190,200,0.2)',
              color: '#f2f4f6',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              outline: 'none',
              resize: 'none',
            }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '2px' }}>
            <button type="submit" className="hero-btn-primary" style={{ padding: '8px 14px', fontSize: '0.68rem' }}>
              <Send size={13} /> {sent ? 'Signal Sent' : 'Fire Signal'}
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hero-btn-ghost"
              style={{ padding: '8px 12px', fontSize: '0.68rem' }}
            >
              GitHub <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={() => onJumpToStop('hero')}
              className="hero-btn-ghost"
              style={{ padding: '8px 12px', fontSize: '0.68rem' }}
              title="Fly back to Hero"
            >
              <ArrowUp size={13} /> Top
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .contact-panel-shell {
            left: 16px !important;
            width: calc(100vw - 32px) !important;
            bottom: 24px !important;
          }
        }
      `}</style>
    </section>
  );
}
