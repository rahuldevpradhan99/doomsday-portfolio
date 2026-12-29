import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Sparkles } from 'lucide-react';
import { ALL_REPOS_URL, PROJECT_SLOTS } from '../../data/projectsPlaceholder';
import { SKILL_CORES, SUPPORTING_STACK } from '../../data/skillsData';

const EMAIL = 'rahuldevpradhan99@gmail.com';
const GITHUB_URL = 'https://github.com/rahuldevpradhan99';

interface DawnWorkModeProps {
  onSwitchToScenic: () => void;
  onOpenMenu: () => void;
}

/**
 * Clean zero-WebGL Reader View of Rahul's portfolio in a crisp daylight slate-and-crimson palette.
 */
export function DawnWorkMode({ onSwitchToScenic, onOpenMenu }: DawnWorkModeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #f6f8fc 0%, #edf2f8 52%, #f8f5f2 100%)',
        color: '#0f172a',
        position: 'relative',
        overflowX: 'clip',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          padding: '18px clamp(20px, 5vw, 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(246, 248, 252, 0.8)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(15, 23, 42, 0.08)',
        }}
      >
        <a
          href="#top"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#0f172a',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#dc2626',
            }}
          />
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.35rem' }}>
            Rahul Dev Pradhan
          </span>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={onSwitchToScenic}
            className="bnd-btn-ghost"
            style={{ padding: '8px 15px', fontSize: '0.76rem' }}
          >
            <Sparkles size={13} color="#dc2626" /> 3D Skyline
          </button>
          <button
            type="button"
            className="bnd-menu-toggle"
            aria-expanded="false"
            aria-label="Open menu"
            onClick={onOpenMenu}
          >
            <span className="bnd-menu-line" />
            <span className="bnd-menu-line" />
          </button>
        </div>
      </header>

      <main
        id="top"
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1160px',
          margin: '0 auto',
          padding: 'clamp(52px, 8vh, 96px) clamp(20px, 5vw, 56px) 92px',
        }}
      >
        {/* Hero */}
        <section style={{ marginBottom: 'clamp(56px, 9vh, 108px)' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#1d4ed8',
              marginBottom: '14px',
            }}
          >
            Backend Engineering · Applied AI · Bhubaneswar, IN
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(3.1rem, 7.8vw, 6rem)',
              fontWeight: 400,
              lineHeight: 0.96,
              letterSpacing: '-0.02em',
              color: '#0f172a',
              maxWidth: '880px',
            }}
          >
            Resilient Backend Systems
            <br />
            <span style={{ fontStyle: 'italic', color: '#dc2626' }}>&amp; Applied AI</span> Tooling.
          </h1>
          <p
            style={{
              marginTop: '22px',
              maxWidth: '580px',
              fontSize: 'clamp(1rem, 1.45vw, 1.12rem)',
              lineHeight: 1.65,
              color: '#475569',
              fontWeight: 300,
            }}
          >
            Associate Product Engineer with <strong style={{ color: '#0f172a', fontWeight: 500 }}>3+ years of IT experience</strong> building enterprise healthcare workflows, developer utilities, and practical LLM &amp; RAG systems.
          </p>
          <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <a href="#work" className="bnd-btn-solid">
              Featured Repositories <ArrowUpRight size={15} />
            </a>
            <button type="button" onClick={onSwitchToScenic} className="bnd-btn-ghost">
              Launch 3D Skyline
            </button>
          </div>
        </section>

        {/* Featured Repositories */}
        <section id="work" style={{ marginBottom: 'clamp(56px, 9vh, 108px)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '26px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(15, 23, 42, 0.12)',
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400 }}>
              Featured Repositories
            </h2>
            <a
              href={ALL_REPOS_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#1d4ed8',
                textDecoration: 'none',
              }}
            >
              All 25 Repositories ↗
            </a>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {PROJECT_SLOTS.map((proj, idx) => (
              <article
                key={proj.id}
                className="bnd-card"
                style={{
                  borderRadius: '18px',
                  padding: '26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '20px',
                  borderTop: idx % 2 === 0 ? '3px solid #dc2626' : '3px solid #1d4ed8',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      letterSpacing: '0.1em',
                      color: '#64748b',
                      textTransform: 'uppercase',
                      marginBottom: '12px',
                    }}
                  >
                    <span>{proj.slot}</span>
                    <span>{proj.language}</span>
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: '1.8rem',
                      fontWeight: 400,
                      color: '#0f172a',
                      lineHeight: 1.1,
                      marginBottom: '10px',
                    }}
                  >
                    {proj.name}
                  </h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: '#475569' }}>
                    {proj.description}
                  </p>
                </div>

                <a
                  href={proj.link}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    color: idx % 2 === 0 ? '#dc2626' : '#1d4ed8',
                    textDecoration: 'none',
                  }}
                >
                  {proj.linkLabel} <ArrowUpRight size={15} />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Technical Stack */}
        <section id="skills" style={{ marginBottom: 'clamp(56px, 9vh, 108px)' }}>
          <h2
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              fontWeight: 400,
              marginBottom: '22px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(15, 23, 42, 0.12)',
            }}
          >
            Technical Stack
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '16px',
            }}
          >
            {SKILL_CORES.map((core) => (
              <div key={core.id} className="bnd-card" style={{ borderRadius: '14px', padding: '20px' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.62rem',
                    letterSpacing: '0.12em',
                    color: '#1d4ed8',
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                  }}
                >
                  {core.category}
                </div>
                <div style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.5rem', marginBottom: '8px' }}>
                  {core.name}
                </div>
                <p style={{ fontSize: '0.84rem', lineHeight: 1.55, color: '#475569' }}>
                  {core.summary}
                </p>
              </div>
            ))}
          </div>
          <p
            style={{
              marginTop: '18px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: '#64748b',
              letterSpacing: '0.04em',
            }}
          >
            Also working with: {SUPPORTING_STACK.join(' · ')}
          </p>
        </section>

        {/* Contact */}
        <footer
          id="contact"
          style={{
            paddingTop: '44px',
            borderTop: '1px solid rgba(15, 23, 42, 0.14)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '20px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.5rem, 5.5vw, 4.4rem)',
              fontWeight: 400,
              lineHeight: 1,
            }}
          >
            Let&apos;s build something <span style={{ fontStyle: 'italic', color: '#dc2626' }}>reliable.</span>
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="bnd-btn-solid">
              GitHub Profile <ArrowUpRight size={15} />
            </a>
            <button type="button" onClick={handleCopy} className="bnd-btn-ghost">
              <Mail size={14} /> {EMAIL} {copied ? <Check size={14} color="#1d4ed8" /> : <Copy size={13} />}
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
