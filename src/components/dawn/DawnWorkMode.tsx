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
 * Crisp zero-WebGL "Get straight to work" editorial light-mode portfolio
 * matching designeryash.com's calm magazine clarity with Brand New Day crimson & cobalt accents.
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
        background: 'linear-gradient(180deg, #f5efe8 0%, #ede4da 48%, #f4eee7 100%)',
        color: '#161a22',
        position: 'relative',
        overflowX: 'clip',
      }}
    >
      {/* Subtle architectural silk guide lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.24,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <path d="M -50 180 Q 620 420 1490 90" fill="none" stroke="#c92434" strokeWidth="1" />
        <path d="M -80 760 Q 760 460 1520 790" fill="none" stroke="#1b4587" strokeWidth="1" />
      </svg>

      {/* Minimal Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          padding: '20px clamp(20px, 5vw, 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(245, 239, 232, 0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(22, 26, 34, 0.06)',
        }}
      >
        <a
          href="#top"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#161a22',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#c92434',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: '1.35rem',
              letterSpacing: '-0.01em',
            }}
          >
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
            <Sparkles size={13} color="#c92434" /> Scenic 3D Route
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
          maxWidth: '1180px',
          margin: '0 auto',
          padding: 'clamp(56px, 9vh, 112px) clamp(20px, 5vw, 56px) 96px',
        }}
      >
        {/* Editorial Hero */}
        <section style={{ marginBottom: 'clamp(64px, 10vh, 120px)' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#1b4587',
              marginBottom: '18px',
            }}
          >
            Software Engineer · Backend &amp; Applied AI · Bhubaneswar, IN
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(3.2rem, 8.2vw, 6.4rem)',
              fontWeight: 400,
              lineHeight: 0.96,
              letterSpacing: '-0.02em',
              color: '#161a22',
              maxWidth: '920px',
            }}
          >
            Engineer By Trade.
            <br />
            <span style={{ fontStyle: 'italic', color: '#c92434' }}>Builder</span> By Habit.
          </h1>
          <p
            style={{
              marginTop: '24px',
              maxWidth: '580px',
              fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
              lineHeight: 1.65,
              color: '#464d59',
              fontWeight: 300,
            }}
          >
            Associate Product Engineer with <strong style={{ color: '#161a22', fontWeight: 500 }}>3+ years of IT experience</strong> shaping enterprise healthcare workflows, developer tooling, and reliable backend &amp; AI agent systems.
          </p>
          <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <a href="#work" className="bnd-btn-solid">
              Explore Selected Work <ArrowUpRight size={15} />
            </a>
            <button type="button" onClick={onSwitchToScenic} className="bnd-btn-ghost">
              Take the Scenic 3D Route
            </button>
          </div>
        </section>

        {/* Selected Projects Editorial Grid */}
        <section id="work" style={{ marginBottom: 'clamp(64px, 10vh, 120px)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '28px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(22, 26, 34, 0.14)',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 400,
              }}
            >
              Selected Work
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
                color: '#1b4587',
                textDecoration: 'none',
              }}
            >
              All 25 Repositories ↗
            </a>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '22px',
            }}
          >
            {PROJECT_SLOTS.map((proj, idx) => (
              <article
                key={proj.id}
                className="bnd-card"
                style={{
                  borderRadius: '18px',
                  padding: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '22px',
                  borderTop: idx % 2 === 0 ? '3px solid #c92434' : '3px solid #1b4587',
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
                      color: '#676e7a',
                      textTransform: 'uppercase',
                      marginBottom: '14px',
                    }}
                  >
                    <span>{proj.slot}</span>
                    <span>{proj.language}</span>
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: '1.85rem',
                      fontWeight: 400,
                      color: '#161a22',
                      lineHeight: 1.1,
                      marginBottom: '10px',
                    }}
                  >
                    {proj.name}
                  </h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: '#4d5461' }}>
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
                    color: idx % 2 === 0 ? '#c92434' : '#1b4587',
                    textDecoration: 'none',
                  }}
                >
                  {proj.linkLabel} <ArrowUpRight size={15} />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Core Architecture / Skills */}
        <section id="skills" style={{ marginBottom: 'clamp(64px, 10vh, 120px)' }}>
          <h2
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              fontWeight: 400,
              marginBottom: '24px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(22, 26, 34, 0.14)',
            }}
          >
            Core Stack
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '16px',
            }}
          >
            {SKILL_CORES.map((core) => (
              <div
                key={core.id}
                className="bnd-card"
                style={{ borderRadius: '14px', padding: '20px' }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.62rem',
                    letterSpacing: '0.12em',
                    color: '#1b4587',
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                  }}
                >
                  {core.category}
                </div>
                <div style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.5rem', marginBottom: '8px' }}>
                  {core.name}
                </div>
                <p style={{ fontSize: '0.84rem', lineHeight: 1.55, color: '#4d5461' }}>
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
              color: '#5d6472',
              letterSpacing: '0.04em',
            }}
          >
            Also working with: {SUPPORTING_STACK.join(' · ')}
          </p>
        </section>

        {/* Contact Finale */}
        <footer
          id="contact"
          style={{
            paddingTop: '48px',
            borderTop: '1px solid rgba(22, 26, 34, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '22px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.8rem, 6vw, 4.8rem)',
              fontWeight: 400,
              lineHeight: 0.98,
            }}
          >
            Pull up a <span style={{ fontStyle: 'italic', color: '#c92434' }}>chair.</span>
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="bnd-btn-solid">
              Let&apos;s Connect on GitHub <ArrowUpRight size={15} />
            </a>
            <button type="button" onClick={handleCopy} className="bnd-btn-ghost">
              <Mail size={14} /> {EMAIL} {copied ? <Check size={14} color="#1b4587" /> : <Copy size={13} />}
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
