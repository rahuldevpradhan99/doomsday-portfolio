import { FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Send,
} from 'lucide-react';
import { ALL_REPOS_URL, PROJECT_SLOTS } from '../../data/projectsPlaceholder';
import { SKILL_CORES, SkillCoreSpec, SUPPORTING_STACK } from '../../data/skillsData';
import { CAMERA_STOPS, StopId } from '../../scene/cameraPath';
import type { SceneMode } from '../HeroOverlay';

const EMAIL = 'rahuldevpradhan99@gmail.com';
const GITHUB_URL = 'https://github.com/rahuldevpradhan99';

interface DawnMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  sceneMode: SceneMode;
  onSetSceneMode: (mode: SceneMode) => void;
  onJumpToStop: (id: StopId) => void;
}

/**
 * Full-screen warm porcelain editorial menu drawer inspired directly by designeryash.com:
 * Giant Instrument Serif links, expandable project count, email copy, and discreet scene switcher.
 */
export function DawnMenuDrawer({
  open,
  onClose,
  sceneMode,
  onSetSceneMode,
  onJumpToStop,
}: DawnMenuDrawerProps) {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const navJump = (id: StopId) => {
    onClose();
    if (sceneMode === 'work') {
      const targetEl = document.getElementById(id === 'hero' ? 'top' : id === 'projects' ? 'work' : id);
      targetEl?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onJumpToStop(id);
  };

  const modes: { id: SceneMode; label: string }[] = [
    { id: 'dawn', label: 'Brand New Day (3D)' },
    { id: 'work', label: 'Straight to Work' },
    { id: 'throne', label: 'Throne Hall (3D)' },
    { id: 'battlefield', label: 'Battlefield (3D)' },
    { id: 'video', label: 'Video BG' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site Menu"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 130,
        background: '#efe7e0',
        color: '#161a22',
        padding: '24px clamp(20px, 5vw, 60px) 36px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflowY: 'auto',
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.45rem' }}>
          RDP <span style={{ color: '#c92434' }}>·</span> Index
        </span>
        <button
          type="button"
          className="bnd-menu-toggle"
          aria-expanded="true"
          aria-label="Close menu"
          onClick={onClose}
        >
          <span className="bnd-menu-line" />
          <span className="bnd-menu-line" />
        </button>
      </div>

      {/* Main Giant Editorial Nav */}
      <nav aria-label="Primary navigation" style={{ margin: '36px 0' }}>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { id: 'hero' as StopId, label: 'Index' },
            { id: 'about' as StopId, label: 'About' },
            { id: 'skills' as StopId, label: 'Skills' },
          ].map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => navJump(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-editorial)',
                  fontSize: 'clamp(2.8rem, 7vw, 4.8rem)',
                  lineHeight: 1.02,
                  color: '#161a22',
                }}
              >
                {item.label}
              </button>
            </li>
          ))}

          <li>
            <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '16px' }}>
              <button
                type="button"
                onClick={() => navJump('projects')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-editorial)',
                  fontSize: 'clamp(2.8rem, 7vw, 4.8rem)',
                  lineHeight: 1.02,
                  color: '#161a22',
                }}
              >
                Work
              </button>
              <button
                type="button"
                onClick={() => setProjectsOpen((v) => !v)}
                style={{
                  background: 'none',
                  border: '1px solid rgba(22,26,34,0.2)',
                  borderRadius: '999px',
                  padding: '4px 12px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: '#c92434',
                }}
              >
                {PROJECT_SLOTS.length} {projectsOpen ? '−' : '+'}
              </button>
            </div>
            {projectsOpen && (
              <ul
                style={{
                  listStyle: 'none',
                  marginTop: '10px',
                  paddingLeft: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {PROJECT_SLOTS.map((p) => (
                  <li key={p.id}>
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: '#1b4587',
                        textDecoration: 'none',
                        fontSize: '0.96rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      {p.slot} · {p.name} <ArrowUpRight size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>

          <li>
            <button
              type="button"
              onClick={() => navJump('contact')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.8rem, 7vw, 4.8rem)',
                lineHeight: 1.02,
                color: '#161a22',
              }}
            >
              Contact
            </button>
          </li>
        </ul>
      </nav>

      {/* Bottom: Mode Switcher + Contact Copy */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(22, 26, 34, 0.14)',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.66rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#636a78',
              marginBottom: '10px',
            }}
          >
            Experience Mode
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {modes.map((m) => {
              const active = sceneMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSetSceneMode(m.id);
                    onClose();
                  }}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '999px',
                    background: active ? '#161a22' : 'rgba(255,252,248,0.65)',
                    border: `1px solid ${active ? '#161a22' : 'rgba(22,26,34,0.18)'}`,
                    color: active ? '#faf6f1' : '#161a22',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="bnd-btn-solid">
              Let&apos;s Connect <ArrowUpRight size={14} />
            </a>
            <button type="button" onClick={handleCopy} className="bnd-btn-ghost">
              <Mail size={14} /> {EMAIL} {copied ? <Check size={14} /> : <Copy size={13} />}
            </button>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: '#6b6f78' }}>
            © 2026 Rahul Dev Pradhan
          </span>
        </div>
      </div>
    </div>
  );
}

interface DawnPortfolioUIProps {
  scrollProgress: number;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  onJumpToStop: (id: StopId) => void;
  onSwitchToWork: () => void;
  onOpenMenu: () => void;
}

/**
 * Clean editorial HUD + 5-stop daylight overlays for the 60 FPS "Brand New Day" 3D journey.
 * Captures designeryash.com's airy porcelain polish, serif elegance & quiet navigation.
 */
export function DawnPortfolioUI({
  scrollProgress,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  onJumpToStop,
  onSwitchToWork,
  onOpenMenu,
}: DawnPortfolioUIProps) {
  const [copied, setCopied] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const heroFade = Math.max(0, Math.min(1, 1 - scrollProgress / 0.14));
  const aboutVis = Math.max(0, Math.min(1, 1 - (Math.abs(scrollProgress - 0.25) - 0.06) / 0.085));
  const skillsVis = Math.max(0, Math.min(1, 1 - (Math.abs(scrollProgress - 0.5) - 0.06) / 0.085));
  const workVis = Math.max(0, Math.min(1, 1 - (Math.abs(scrollProgress - 0.75) - 0.06) / 0.085));
  const contactVis = Math.max(0, Math.min(1, (scrollProgress - 0.85) / 0.1));

  const activeSkill = SKILL_CORES.find((s) => s.id === selectedSkillId) ?? SKILL_CORES[0];
  const activeProj = PROJECT_SLOTS.find((p) => p.id === selectedProjectId) ?? PROJECT_SLOTS[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(message || 'Hi Rahul, I explored your portfolio and would love to connect.');
    window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`, '_blank');
  };

  return (
    <>
      {/* Minimal designeryash-style Header: Monogram Left + 2-Line Menu Toggle Right */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          padding: '22px clamp(20px, 4.5vw, 52px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => onJumpToStop('hero')}
          style={{
            pointerEvents: 'auto',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '9px',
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
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.35rem', letterSpacing: '-0.01em' }}>
            RDP
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', pointerEvents: 'auto' }}>
          <button
            type="button"
            onClick={onSwitchToWork}
            className="bnd-btn-ghost hide-sm"
            style={{ padding: '8px 14px', fontSize: '0.76rem' }}
          >
            Straight to Work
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

      {/* Quiet frosted station jump rail */}
      <nav
        aria-label="Portfolio sections"
        style={{
          position: 'fixed',
          right: 'clamp(14px, 2.5vw, 28px)',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 35,
          display: 'flex',
          flexDirection: 'column',
          gap: '11px',
          alignItems: 'flex-end',
          padding: '12px 13px',
          borderRadius: '18px',
          background: 'rgba(250, 246, 241, 0.72)',
          border: '1px solid rgba(22, 26, 34, 0.1)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        {CAMERA_STOPS.map((stop) => {
          const isCurrent = Math.abs(scrollProgress - stop.progress) < 0.13;
          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => onJumpToStop(stop.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: isCurrent ? '#161a22' : 'rgba(22, 26, 34, 0.45)',
              }}
            >
              <span className="hide-sm">{stop.id === 'projects' ? 'Work' : stop.label}</span>
              <span
                style={{
                  width: isCurrent ? '8px' : '5px',
                  height: isCurrent ? '8px' : '5px',
                  borderRadius: '50%',
                  background: isCurrent ? '#c92434' : 'rgba(22, 26, 34, 0.3)',
                  transition: 'all 0.2s ease',
                }}
              />
            </button>
          );
        })}
      </nav>

      {/* 01 HERO — Warm sunlit editorial serif title */}
      {heroFade > 0.01 && (
        <section
          aria-label="Rahul Dev Pradhan"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
            padding: '0 clamp(22px, 5vw, 68px) clamp(38px, 7vh, 72px)',
            pointerEvents: 'none',
            opacity: heroFade,
            transform: `translateY(-${Math.min(28, scrollProgress * 180)}px)`,
          }}
        >
          <div
            className="bnd-rise-1"
            style={{
              display: 'inline-block',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(250, 246, 241, 0.82)',
              border: '1px solid rgba(22, 26, 34, 0.1)',
              backdropFilter: 'blur(10px)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#1b4587',
              marginBottom: '14px',
            }}
          >
            Brand New Day · Backend &amp; Applied AI
          </div>
          <h1
            className="bnd-rise-2"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(3rem, 7.6vw, 5.8rem)',
              fontWeight: 400,
              lineHeight: 0.94,
              letterSpacing: '-0.02em',
              color: '#161a22',
              textShadow: '0 4px 28px rgba(243, 237, 230, 0.72)',
            }}
          >
            Engineer By Trade.
            <br />
            <span style={{ fontStyle: 'italic', color: '#c92434' }}>Builder</span> By Habit.
          </h1>
          <p
            className="bnd-rise-3"
            style={{
              marginTop: '14px',
              maxWidth: '460px',
              fontSize: '0.96rem',
              lineHeight: 1.6,
              color: '#2d333d',
            }}
          >
            Crafting calm, resilient backend architectures and applied AI systems — framed in morning light.
          </p>
          <div
            className="bnd-rise-3"
            style={{
              marginTop: '22px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              pointerEvents: heroFade > 0.25 ? 'auto' : 'none',
            }}
          >
            <button type="button" onClick={() => onJumpToStop('about')} className="bnd-btn-solid">
              Scroll to Explore <ArrowDown size={14} />
            </button>
          </div>
        </section>
      )}

      {/* 02 ABOUT */}
      {aboutVis > 0.01 && (
        <section
          aria-label="About Rahul"
          style={{
            position: 'fixed',
            left: 'clamp(18px, 4.5vw, 56px)',
            bottom: 'clamp(32px, 8vh, 76px)',
            zIndex: 25,
            width: 'min(440px, calc(100vw - 64px))',
            opacity: aboutVis,
            transform: `translateY(${(1 - aboutVis) * 18}px)`,
            pointerEvents: aboutVis > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="bnd-card" style={{ borderRadius: '20px', padding: '26px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#1b4587',
                marginBottom: '8px',
              }}
            >
              02 / About · Bhubaneswar, IN
            </div>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: '2.25rem', fontWeight: 400, lineHeight: 1.05 }}>
              Noticing what holds systems together.
            </h2>
            <p style={{ marginTop: '12px', fontSize: '0.9rem', lineHeight: 1.62, color: '#454c59' }}>
              Associate Product Engineer with <strong style={{ color: '#161a22' }}>3+ years of IT experience</strong> across enterprise healthcare workflows, clean REST &amp; microservice APIs, and applied LLM / RAG engineering.
            </p>
            <div style={{ marginTop: '18px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => onJumpToStop('skills')} className="bnd-btn-solid">
                Core Stack <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => onJumpToStop('hero')} className="bnd-btn-ghost">
                Top
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 03 SKILLS */}
      {skillsVis > 0.01 && (
        <section
          aria-label="Core Stack"
          style={{
            position: 'fixed',
            left: 'clamp(18px, 4.5vw, 56px)',
            bottom: 'clamp(32px, 8vh, 76px)',
            zIndex: 25,
            width: 'min(420px, calc(100vw - 64px))',
            opacity: skillsVis,
            transform: `translateY(${(1 - skillsVis) * 18}px)`,
            pointerEvents: skillsVis > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="bnd-card" style={{ borderRadius: '20px', padding: '24px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#c92434',
                marginBottom: '8px',
              }}
            >
              03 / Core Architecture
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
              {SKILL_CORES.map((core) => {
                const active = core.id === activeSkill.id;
                return (
                  <button
                    key={core.id}
                    type="button"
                    onClick={() => onSelectSkill(core.id)}
                    style={{
                      padding: '5px 11px',
                      borderRadius: '999px',
                      background: active ? '#161a22' : 'rgba(255,255,255,0.6)',
                      border: `1px solid ${active ? '#161a22' : 'rgba(22,26,34,0.16)'}`,
                      color: active ? '#faf6f1' : '#3a414d',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                    }}
                  >
                    {core.name}
                  </button>
                );
              })}
            </div>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: '2rem', fontWeight: 400 }}>
              {activeSkill.name}
            </h2>
            <p style={{ marginTop: '6px', fontSize: '0.88rem', lineHeight: 1.56, color: '#474f5e' }}>
              {activeSkill.summary}
            </p>
            <div
              style={{
                marginTop: '12px',
                paddingTop: '10px',
                borderTop: '1px solid rgba(22,26,34,0.1)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                color: '#636a78',
              }}
            >
              Also: {SUPPORTING_STACK.join(' · ')}
            </div>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => onJumpToStop('projects')} className="bnd-btn-solid">
                Selected Work <ArrowDown size={14} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 04 WORK */}
      {workVis > 0.01 && (
        <section
          aria-label="Selected Projects"
          style={{
            position: 'fixed',
            left: 'clamp(18px, 4.5vw, 56px)',
            bottom: 'clamp(28px, 6.5vh, 64px)',
            zIndex: 25,
            width: 'min(480px, calc(100vw - 64px))',
            opacity: workVis,
            transform: `translateY(${(1 - workVis) * 18}px)`,
            pointerEvents: workVis > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="bnd-card" style={{ borderRadius: '20px', padding: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#1b4587',
                marginBottom: '10px',
              }}
            >
              <span>04 / Selected Work</span>
              <a href={ALL_REPOS_URL} target="_blank" rel="noreferrer" style={{ color: '#c92434', textDecoration: 'none' }}>
                All 25 Repos ↗
              </a>
            </div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
              {PROJECT_SLOTS.map((p) => {
                const active = p.id === activeProj.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    style={{
                      flex: 1,
                      padding: '6px',
                      borderRadius: '999px',
                      background: active ? '#c92434' : 'rgba(255,255,255,0.65)',
                      border: `1px solid ${active ? '#c92434' : 'rgba(22,26,34,0.16)'}`,
                      color: active ? '#fff' : '#3a414d',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      cursor: 'pointer',
                    }}
                  >
                    {p.slot}
                  </button>
                );
              })}
            </div>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: '2rem', fontWeight: 400, lineHeight: 1.05 }}>
              {activeProj.name}
            </h2>
            <p style={{ marginTop: '6px', fontSize: '0.88rem', lineHeight: 1.56, color: '#474f5e' }}>
              {activeProj.description}
            </p>
            <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a href={activeProj.link} target="_blank" rel="noreferrer" className="bnd-btn-solid">
                Explore Project <ArrowUpRight size={14} />
              </a>
              <button type="button" onClick={() => onJumpToStop('contact')} className="bnd-btn-ghost">
                Contact <ArrowDown size={14} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 05 CONTACT — designeryash.com signature finale */}
      {contactVis > 0.01 && (
        <section
          aria-label="Contact Rahul"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 25,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '24px',
            pointerEvents: contactVis > 0.35 ? 'auto' : 'none',
            opacity: contactVis,
            transform: `translateY(${(1 - contactVis) * 20}px)`,
          }}
        >
          <div className="bnd-card" style={{ borderRadius: '26px', padding: 'clamp(28px, 4vw, 44px)', maxWidth: '540px', width: '100%' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.66rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#1b4587',
                marginBottom: '10px',
              }}
            >
              05 / Open for Backend &amp; AI Roles
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.6rem, 5.5vw, 4rem)',
                fontWeight: 400,
                lineHeight: 0.98,
                color: '#161a22',
              }}
            >
              Pull up a <span style={{ fontStyle: 'italic', color: '#c92434' }}>chair.</span>
            </h2>

            <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
              <button type="button" onClick={() => onJumpToStop('hero')} className="bnd-btn-ghost">
                <ArrowLeft size={14} /> Back to Start
              </button>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="bnd-btn-solid">
                Let&apos;s Connect <ArrowUpRight size={14} />
              </a>
            </div>

            <div style={{ marginTop: '18px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <button type="button" onClick={handleCopy} className="bnd-btn-ghost" style={{ padding: '7px 14px', fontSize: '0.74rem' }}>
                <Mail size={13} /> {EMAIL} {copied ? <Check size={13} color="#1b4587" /> : <Copy size={12} />}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen((v) => !v)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.76rem',
                  color: '#c92434',
                  textDecoration: 'underline',
                }}
              >
                {formOpen ? 'Hide note' : 'Write a note'}
              </button>
            </div>

            {formOpen && (
              <form onSubmit={handleSubmit} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(22,26,34,0.18)',
                    background: '#fffcf8',
                    color: '#161a22',
                    fontSize: '0.84rem',
                  }}
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Brief message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(22,26,34,0.18)',
                    background: '#fffcf8',
                    color: '#161a22',
                    fontSize: '0.84rem',
                    resize: 'none',
                  }}
                />
                <button type="submit" className="bnd-btn-solid" style={{ alignSelf: 'flex-start' }}>
                  <Send size={13} /> Send Note
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </>
  );
}
