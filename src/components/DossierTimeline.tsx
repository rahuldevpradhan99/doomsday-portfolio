import { Activity, CheckCircle2 } from 'lucide-react';
import { DOSSIER_TIMELINE } from '../data/arsenalData';

export function DossierTimeline() {
  return (
    <section id="dossier" className="citadel-container section-block">
      <div className="section-header">
        <span className="section-kicker">
          <Activity size={15} /> SECTOR 03 // BATTLEWORLD WAR LOG
        </span>
        <h2 className="section-title">Fallen, Scarred, Never Surrendered</h2>
        <p className="section-subtitle">
          Chronicle of the Resistance: from Earth-616 full-stack origins and enterprise healthcare systems to forging autonomous GenAI weapons against Doom&apos;s incursion.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {DOSSIER_TIMELINE.map((item) => (
          <div key={item.codename} className="doom-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--accent-bright)', letterSpacing: '0.12em' }}>
              {item.era}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--secondary)' }}>
              {item.codename}
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--text-primary)' }}>
              {item.role}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              {item.summary}
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
              {item.highlights.map((h) => (
                <li key={h} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--accent-bright)', flexShrink: 0, marginTop: '2px' }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
