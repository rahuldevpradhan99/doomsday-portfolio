import { useMemo, useState } from 'react';
import { ExternalLink, FolderGit2, GitFork, Globe, Navigation, Search, Shield, X } from 'lucide-react';
import { EarthId, THREE_EARTHS, getEarthIdForRepo, getEarthMeta } from '../data/earthMapping';
import { GitHubRepo, REPOSITORIES } from '../data/githubData';
import { soundFx } from '../utils/soundFx';

interface ProjectVaultProps {
  selectedRepo: GitHubRepo | null;
  onSelectRepo: (repo: GitHubRepo | null) => void;
  onLocateIn3D: (repo: GitHubRepo) => void;
}

const TIERS = ['ALL', 'OMEGA', 'ALPHA', 'VARIANT'] as const;
const EARTH_FILTERS: ('ALL' | EarthId)[] = ['ALL', 'earth-616', 'earth-838', 'earth-10005'];

export function ProjectVault({ selectedRepo, onSelectRepo, onLocateIn3D }: ProjectVaultProps) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<(typeof TIERS)[number]>('ALL');
  const [earthFilter, setEarthFilter] = useState<'ALL' | EarthId>('ALL');
  const [langFilter, setLangFilter] = useState<string>('ALL');

  const languages = useMemo(() => {
    const set = new Set<string>();
    REPOSITORIES.forEach((r) => set.add(r.language));
    return ['ALL', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    return REPOSITORIES.filter((repo) => {
      if (tierFilter !== 'ALL' && repo.threatTier !== tierFilter) return false;
      if (earthFilter !== 'ALL' && getEarthIdForRepo(repo) !== earthFilter) return false;
      if (langFilter !== 'ALL' && repo.language !== langFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${repo.name} ${repo.description ?? ''} ${repo.language} ${repo.sector} ${getEarthIdForRepo(repo)} ${repo.topics.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, tierFilter, earthFilter, langFilter]);

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <section id="vault" className="citadel-container section-block">
      <div className="section-header">
        <span className="section-kicker">
          <FolderGit2 size={15} /> SECTOR 02 // SALVAGED RESISTANCE VAULT
        </span>
        <h2 className="section-title">All {REPOSITORIES.length} Surviving Artifacts</h2>
        <p className="section-subtitle">
          Every public repository from @rahuldevpradhan99 recovered from the Battleworld wreckage. Filter by clearance tier, stack, or search the resistance archive.
        </p>
      </div>

      {/* Controls Bar */}
      <div
        className="doom-panel"
        style={{
          padding: '18px 20px',
          marginBottom: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Search Input */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flex: '1 1 280px',
              padding: '9px 14px',
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid var(--border)',
            }}
          >
            <Search size={16} style={{ color: 'var(--accent-bright)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search repositories, AI agents, JSON tools, portals..."
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.84rem',
              }}
            />
          </div>

          {/* Tier Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {TIERS.map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  onClick={() => {
                    soundFx.playClick();
                    setTierFilter(tier);
                  }}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    padding: '7px 12px',
                    border: `1px solid ${active ? 'var(--border-bright)' : 'var(--border)'}`,
                    background: active ? 'var(--accent-dim)' : 'transparent',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  {tier === 'ALL' ? `ALL (${REPOSITORIES.length})` : tier}
                </button>
              );
            })}
          </div>
        </div>

        {/* Earth Filter Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)', marginRight: '4px' }}>
            EARTH:
          </span>
          {EARTH_FILTERS.map((ef) => {
            const active = earthFilter === ef;
            const meta = ef === 'ALL' ? null : THREE_EARTHS.find((e) => e.id === ef);
            return (
              <button
                key={ef}
                onClick={() => {
                  soundFx.playClick();
                  setEarthFilter(ef);
                }}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  border: `1px solid ${active ? (meta?.accentHex ?? 'var(--border-bright)') : 'var(--border)'}`,
                  background: active ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                  color: active ? (meta?.accentHex ?? 'var(--accent-bright)') : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {meta ? `${meta.name}` : 'ALL EARTHS'}
              </button>
            );
          })}
        </div>

        {/* Language Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)', marginRight: '4px' }}>
            STACK:
          </span>
          {languages.map((lang) => {
            const active = langFilter === lang;
            return (
              <button
                key={lang}
                onClick={() => {
                  soundFx.playClick();
                  setLangFilter(lang);
                }}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  border: `1px solid ${active ? 'var(--border-bright)' : 'var(--border)'}`,
                  background: active ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {lang}
              </button>
            );
          })}
          <span
            style={{
              marginLeft: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              color: 'var(--accent-bright)',
            }}
          >
            SHOWING {filtered.length} / {REPOSITORIES.length}
          </span>
        </div>
      </div>

      {/* Repo Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '20px',
        }}
      >
        {filtered.map((repo) => {
          const earthMeta = getEarthMeta(getEarthIdForRepo(repo));
          return (
          <article
            key={repo.id}
            onClick={() => {
              soundFx.playPortalOpen();
              onSelectRepo(repo);
            }}
            onMouseEnter={() => soundFx.playHover()}
            className="doom-panel"
            style={{
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
              cursor: 'pointer',
            }}
          >
            <div>
              {/* Top Meta Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: earthMeta.accentHex }}>
                  {earthMeta.name} · {repo.code}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    padding: '3px 8px',
                    border: '1px solid var(--border-bright)',
                    background:
                      repo.threatTier === 'OMEGA'
                        ? 'var(--accent-dim)'
                        : repo.threatTier === 'VARIANT'
                        ? 'rgba(56, 189, 248, 0.12)'
                        : 'rgba(255,255,255,0.04)',
                    color:
                      repo.threatTier === 'OMEGA'
                        ? 'var(--accent-bright)'
                        : repo.threatTier === 'VARIANT'
                        ? 'var(--secondary)'
                        : 'var(--text-primary)',
                  }}
                >
                  {repo.threatTier}
                </span>
              </div>

              {/* Repo Title */}
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.12rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '8px',
                  wordBreak: 'break-word',
                }}
              >
                {repo.name}
              </h3>

              {/* Description */}
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.88rem',
                  lineHeight: 1.55,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {repo.description ||
                  `${repo.sector} repository engineered in ${repo.language}. Click to inspect full GitHub telemetry and launch links.`}
              </p>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {repo.topics.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {repo.topics.map((t) => (
                    <span
                      key={t}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.68rem',
                        padding: '2px 8px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid var(--border)',
                        color: 'var(--accent-bright)',
                      }}
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--accent-bright)',
                      boxShadow: '0 0 8px var(--accent-glow)',
                    }}
                  />
                  {repo.language}
                  {repo.fork && (
                    <span title="Forked Repository" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--secondary)' }}>
                      <GitFork size={12} />
                    </span>
                  )}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFx.playPortalOpen();
                      onLocateIn3D(repo);
                    }}
                    title={`Fly Doctor Doom to ${repo.name} on ${earthMeta.name}`}
                    style={{
                      background: 'transparent',
                      border: `1px solid ${earthMeta.accentHex}66`,
                      color: earthMeta.accentHex,
                      padding: '2px 7px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    <Navigation size={11} /> 3D
                  </button>
                  {repo.homepage && (
                    <a
                      href={repo.homepage}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: 'var(--secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                      <Globe size={13} /> Live
                    </a>
                  )}
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ color: 'var(--accent-bright)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                  >
                    Code <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      {/* Tactical Dossier Modal */}
      {selectedRepo && (
        <div
          onClick={() => onSelectRepo(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            background: 'rgba(2, 4, 3, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="doom-panel"
            style={{
              maxWidth: '620px',
              width: '100%',
              padding: '28px',
              borderColor: 'var(--border-bright)',
              boxShadow: '0 0 60px var(--accent-dim)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '14px',
                borderBottom: '1px solid var(--border)',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-bright)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                <Shield size={16} />
                DOSSIER {selectedRepo.code} // {selectedRepo.threatTier} CLEARANCE
              </div>
              <button
                onClick={() => onSelectRepo(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                aria-label="Close Dossier"
              >
                <X size={20} />
              </button>
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', marginBottom: '10px', wordBreak: 'break-word' }}>
              {selectedRepo.name}
            </h3>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '20px', fontSize: '0.95rem' }}>
              {selectedRepo.description ||
                `${selectedRepo.sector} project written in ${selectedRepo.language}. Part of Rahul Dev Pradhan's public GitHub archive.`}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                marginBottom: '22px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
              }}
            >
              <div style={{ padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)' }}>PRIMARY STACK</div>
                <div style={{ color: 'var(--accent-bright)', marginTop: '4px' }}>{selectedRepo.language}</div>
              </div>
              <div style={{ padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)' }}>SECTOR</div>
                <div style={{ color: 'var(--text-primary)', marginTop: '4px' }}>{selectedRepo.sector}</div>
              </div>
              <div style={{ padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)' }}>LAST PUSHED</div>
                <div style={{ color: 'var(--text-primary)', marginTop: '4px' }}>{formatDate(selectedRepo.pushed_at)}</div>
              </div>
              <div style={{ padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)' }}>ORIGIN TYPE</div>
                <div style={{ color: 'var(--text-primary)', marginTop: '4px' }}>
                  {selectedRepo.fork ? 'Multiverse Fork' : 'Original Citadel Build'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                onClick={() => {
                  const target = selectedRepo;
                  onSelectRepo(null);
                  onLocateIn3D(target);
                }}
                className="doom-btn"
              >
                <Navigation size={15} /> Fly to 3D Beacon
              </button>
              <a href={selectedRepo.html_url} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost">
                Open GitHub Repo <ExternalLink size={15} />
              </a>
              {selectedRepo.homepage && (
                <a href={selectedRepo.homepage} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost">
                  Launch Live Portal <Globe size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
