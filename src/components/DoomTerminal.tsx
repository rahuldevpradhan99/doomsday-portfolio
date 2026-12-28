import { useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { PROFILE, REPOSITORIES } from '../data/githubData';
import { ARSENAL_CATEGORIES } from '../data/arsenalData';
import { soundFx } from '../utils/soundFx';

interface DoomTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleIncursion: () => void;
  onSelectRepoByName: (name: string) => void;
}

interface LogEntry {
  id: number;
  type: 'input' | 'output' | 'system';
  text: string;
}

const SUGGESTED = ['help', 'status', 'assemble', 'whoami', 'skills', 'repos', 'scan Ai-Agent-PDF-Buddy', 'incursion', 'doom'];

export function DoomTerminal({
  isOpen,
  onClose,
  onToggleIncursion,
  onSelectRepoByName,
}: DoomTerminalProps) {
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      type: 'system',
      text: 'DOOM.OS TACTICAL SHELL v20.26 — Type "help" for available commands.',
    },
  ]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!isOpen) return null;

  const pushOutput = (cmd: string, out: string) => {
    setLogs((prev) => [
      ...prev,
      { id: Date.now(), type: 'input', text: `doom@citadel:~$ ${cmd}` },
      { id: Date.now() + 1, type: 'output', text: out },
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    soundFx.playClick();

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'clear') {
      setLogs([]);
      setInput('');
      return;
    }

    if (cmd === 'help') {
      pushOutput(
        trimmed,
        [
          'AVAILABLE COMMANDS:',
          '  status               — Avengers battlefield damage & morale report',
          '  assemble             — Sound the Last Stand rally cry',
          '  whoami               — Identity & engineering clearance',
          '  skills               — List surviving GenAI, Backend & DevOps relics',
          '  repos                — List all 25 salvaged GitHub repositories',
          '  scan <repo-name>     — Open tactical dossier for a repository',
          '  incursion            — Toggle Doom Reign / Last Stand mode',
          '  contact              — Display encrypted comm-link channels',
          '  doom                 — Intercept Victor Von Doom broadcast',
          '  clear                — Clear terminal buffer',
        ].join('\n')
      );
    } else if (cmd === 'status') {
      pushOutput(
        trimmed,
        [
          '=== BATTLEWORLD DAMAGE REPORT ===',
          '[CRIT] Vibranium Shield .... FRACTURED (Holding)',
          '[WARN] Stark Armor Mk-LXXXV  14% POWER (Rerouting)',
          '[FAIL] Bifrost Bridge ...... SEVERED BY DOOM',
          '[OKAY] Resistance Core ..... 100% UNBROKEN',
          'Message: "We lost the first battle. We will not lose the war."',
        ].join('\n')
      );
    } else if (cmd === 'whoami') {
      pushOutput(
        trimmed,
        `${PROFILE.name} (@${PROFILE.login})\nRole: ${PROFILE.title}\nLocation: ${PROFILE.location}\nBio: ${PROFILE.bio}`
      );
    } else if (cmd === 'skills') {
      const summary = ARSENAL_CATEGORIES.map(
        (c) => `[${c.code}] ${c.title}: ${c.skills.map((s) => s.name).join(', ')}`
      ).join('\n');
      pushOutput(trimmed, summary);
    } else if (cmd === 'repos') {
      const list = REPOSITORIES.map(
        (r) => `${r.code} | ${r.name.padEnd(32, ' ')} | ${r.language} | ${r.threatTier}`
      ).join('\n');
      pushOutput(trimmed, `TOTAL REPOSITORIES: ${REPOSITORIES.length}\n${list}`);
    } else if (cmd === 'scan') {
      if (!arg) {
        pushOutput(trimmed, 'Usage: scan <repo-name> (e.g., scan ForgeJSON)');
      } else {
        const match = REPOSITORIES.find((r) => r.name.toLowerCase().includes(arg.toLowerCase()));
        if (match) {
          pushOutput(trimmed, `Locking onto ${match.name} (${match.code})... Opening Dossier.`);
          onSelectRepoByName(match.name);
          onClose();
        } else {
          pushOutput(trimmed, `No repository matching "${arg}" found in Multiverse Vault.`);
        }
      }
    } else if (cmd === 'incursion') {
      onToggleIncursion();
      pushOutput(trimmed, 'MULTIVERSE REALITY POLARITY INVERTED.');
    } else if (cmd === 'contact') {
      pushOutput(
        trimmed,
        `GitHub: ${PROFILE.githubUrl}\nEmail: ${PROFILE.email}\nTwitter/X: https://x.com/${PROFILE.twitter}`
      );
    } else if (cmd === 'assemble') {
      pushOutput(
        trimmed,
        'ON YOUR LEFT...\nThe armor is cracked. The shield is split. Doctor Doom thinks it is over.\nHe is wrong.\nArchitect: Rahul Dev Pradhan | Weapons: Java, Spring Boot, Python, FastAPI, RAG & AI Agents.\nAVENGERS... ASSEMBLE.'
      );
    } else if (cmd === 'doom') {
      pushOutput(
        trimmed,
        '"There is only one intellect capable of unifying Backend Microservices and Autonomous AI Agents... All systems kneel before clean architecture."'
      );
    } else {
      pushOutput(trimmed, `Unknown command: "${cmd}". Type "help" to see valid commands.`);
    }

    setInput('');
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(2, 4, 3, 0.8)',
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
          width: '100%',
          maxWidth: '760px',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          borderColor: 'var(--border-bright)',
          boxShadow: '0 0 50px var(--accent-dim)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-bright)' }}>
            <Terminal size={18} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.88rem', letterSpacing: '0.12em' }}>
              DOOM.OS // COMMAND TERMINAL
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '4px',
            }}
            aria-label="Close Terminal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Suggested quick commands */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            padding: '10px 20px',
            borderBottom: '1px solid var(--border)',
            background: 'rgba(0,0,0,0.25)',
          }}
        >
          {SUGGESTED.map((cmd) => (
            <button
              key={cmd}
              onClick={() => runCommand(cmd)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                padding: '4px 10px',
                background: 'var(--accent-dim)',
                border: '1px solid var(--border)',
                color: 'var(--accent-bright)',
                cursor: 'pointer',
              }}
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Output Buffer */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '18px 20px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem',
            lineHeight: 1.6,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            minHeight: '260px',
          }}
        >
          {logs.map((entry) => (
            <pre
              key={entry.id}
              style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: 'inherit',
                color:
                  entry.type === 'input'
                    ? 'var(--accent-bright)'
                    : entry.type === 'system'
                    ? 'var(--secondary)'
                    : 'var(--text-primary)',
              }}
            >
              {entry.text}
            </pre>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 20px',
            borderTop: '1px solid var(--border)',
            background: 'rgba(0,0,0,0.35)',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-bright)', fontSize: '0.85rem' }}>
            doom@citadel:~$
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command (e.g. help, scan ForgeJSON, doom)..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
            }}
          />
        </form>
      </div>
    </div>
  );
}
