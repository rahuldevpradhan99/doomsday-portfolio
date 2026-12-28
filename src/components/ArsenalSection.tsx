import { useState } from 'react';
import { Cpu, Zap } from 'lucide-react';
import { ARSENAL_CATEGORIES } from '../data/arsenalData';
import { soundFx } from '../utils/soundFx';

export function ArsenalSection() {
  const [activeId, setActiveId] = useState(ARSENAL_CATEGORIES[0].id);
  const activeCategory = ARSENAL_CATEGORIES.find((c) => c.id === activeId) ?? ARSENAL_CATEGORIES[0];

  return (
    <section id="arsenal" className="citadel-container section-block">
      <div className="section-header">
        <span className="section-kicker">
          <Cpu size={15} /> SECTOR 01 // SHATTERED RELICS (STILL OPERATIONAL)
        </span>
        <h2 className="section-title">Surviving Tech &amp; GenAI Arsenal</h2>
        <p className="section-subtitle">
          Doom&apos;s onslaught damaged the grid, but these core engineering systems—backend microservices, agentic AI, vector memory, and DevOps—are still online and fighting back.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left: Category Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {ARSENAL_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  soundFx.playClick();
                  setActiveId(cat.id);
                }}
                onMouseEnter={() => soundFx.playHover()}
                className="doom-panel"
                style={{
                  textAlign: 'left',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  borderColor: isActive ? 'var(--border-bright)' : 'var(--border)',
                  background: isActive ? 'var(--accent-dim)' : 'var(--bg-card)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: isActive ? 'var(--accent-bright)' : 'var(--text-muted)',
                      letterSpacing: '0.14em',
                    }}
                  >
                    {cat.code}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      marginTop: '2px',
                    }}
                  >
                    {cat.title}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--accent-bright)',
                  }}
                >
                  {cat.powerLevel}%
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Core Readout */}
        <div className="doom-panel" style={{ padding: '28px', gridColumn: 'span 1' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              paddingBottom: '18px',
              borderBottom: '1px solid var(--border)',
              marginBottom: '22px',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-bright)' }}>
                {activeCategory.code} // ONLINE
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginTop: '4px' }}>
                {activeCategory.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px' }}>
                {activeCategory.subtitle}
              </p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                border: '1px solid var(--border-bright)',
                background: 'var(--accent-dim)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                color: 'var(--accent-bright)',
              }}
            >
              <Zap size={14} /> POWER: {activeCategory.powerLevel}%
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeCategory.skills.map((skill) => (
              <div key={skill.name}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '6px',
                    gap: '10px',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                      {skill.name}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '10px' }}>
                      {skill.role}
                    </span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--accent-bright)' }}>
                    {skill.mastery}%
                  </span>
                </div>
                <div
                  style={{
                    height: '6px',
                    background: 'rgba(255,255,255,0.06)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${skill.mastery}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--accent), var(--accent-bright))',
                      boxShadow: '0 0 12px var(--accent-glow)',
                      transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
