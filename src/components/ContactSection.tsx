import { FormEvent, useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Radio, Send } from 'lucide-react';
import { PROFILE } from '../data/githubData';
import { soundFx } from '../utils/soundFx';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [transmitted, setTransmitted] = useState(false);

  const copyEmail = () => {
    soundFx.playClick();
    navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    soundFx.playPortalOpen();
    const subject = encodeURIComponent(`[DOOM.OS Comm-Link] Message from ${senderName || 'Multiverse Visitor'}`);
    const body = encodeURIComponent(`From: ${senderName} (${senderEmail})\n\n${message}`);
    window.open(`mailto:${PROFILE.email}?subject=${subject}&body=${body}`, '_blank');
    setTransmitted(true);
    setTimeout(() => setTransmitted(false), 3500);
  };

  return (
    <section id="contact" className="citadel-container section-block" style={{ paddingBottom: '88px' }}>
      <div className="section-header">
        <span className="section-kicker">
          <Radio size={15} /> SECTOR 04 // SUBSPACE COMM-LINK
        </span>
        <h2 className="section-title">Establish Encrypted Contact</h2>
        <p className="section-subtitle">
          Open to collaborating on Backend Engineering, Generative AI, AI Agents, and ambitious developer tooling.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Left: Direct Channels */}
        <div className="doom-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Direct Channels</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Signal latency: Minimal. Reach out directly via email, GitHub, or X/Twitter.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '12px 14px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', overflow: 'hidden' }}>
                <Mail size={16} style={{ color: 'var(--accent-bright)', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{PROFILE.email}</span>
              </div>
              <button
                onClick={copyEmail}
                className="doom-btn doom-btn-ghost"
                style={{ padding: '6px 10px', fontSize: '0.72rem', flexShrink: 0 }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="doom-btn doom-btn-ghost"
              style={{ justifyContent: 'space-between' }}
            >
              <span>GitHub // @{PROFILE.login}</span>
              <ExternalLink size={14} />
            </a>

            {PROFILE.twitter && (
              <a
                href={`https://x.com/${PROFILE.twitter}`}
                target="_blank"
                rel="noreferrer"
                className="doom-btn doom-btn-ghost"
                style={{ justifyContent: 'space-between' }}
              >
                <span>X / Twitter // @{PROFILE.twitter}</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>

        {/* Right: Transmission Form */}
        <form onSubmit={handleSubmit} className="doom-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Send Transmission</h3>

          <input
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your Name / Callsign"
            className="doom-input"
          />
          <input
            required
            type="email"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="Return Frequency (Email)"
            className="doom-input"
          />
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Encrypted payload (Project idea, role, or collaboration)..."
            className="doom-input"
            style={{ resize: 'vertical' }}
          />

          <button type="submit" className="doom-btn" style={{ marginTop: '4px' }}>
            <Send size={15} /> {transmitted ? 'Transmission Dispatched!' : 'Transmit Packet'}
          </button>
        </form>
      </div>

      <footer
        style={{
          marginTop: '64px',
          paddingTop: '24px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.76rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>DOOM.OS CITADEL // BUILT FOR {PROFILE.name.toUpperCase()}</span>
        <span>POWERED BY GITHUB TELEMETRY (@{PROFILE.login})</span>
      </footer>

      <style>{`
        .doom-input {
          width: 100%;
          padding: 11px 14px;
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid var(--border);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.84rem;
          outline: none;
          transition: border-color 0.2s ease;
        }
        .doom-input:focus {
          border-color: var(--border-bright);
        }
      `}</style>
    </section>
  );
}
