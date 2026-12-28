import { useEffect, useRef, useState } from 'react';
import { Crosshair, ExternalLink, Globe, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { GitHubRepo, REPOSITORIES } from '../data/githubData';
import { soundFx } from '../utils/soundFx';

interface BattleworldGameProps {
  onSelectRepo: (repo: GitHubRepo) => void;
  onScrollToClassic: () => void;
}

interface AvengerUnit {
  id: string;
  name: string;
  title: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  defeated: boolean;
  hitFlash: number;
  attackCooldown: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromDoom: boolean;
  color: string;
  life: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  size: number;
}

interface ProjectNode {
  repo: GitHubRepo;
  x: number;
  y: number;
  discovered: boolean;
}

const WORLD_W = 2400;
const WORLD_H = 1600;

const ZONES = [
  { name: 'LATVERIA CITADEL', x: 1200, y: 800, r: 260, color: '#10b981' },
  { name: 'STARK TOWER RUINS', x: 520, y: 420, r: 240, color: '#ef4444' },
  { name: 'SHIELD PERIMETER', x: 1880, y: 440, r: 240, color: '#38bdf8' },
  { name: 'SANCTUM WRECKAGE', x: 540, y: 1200, r: 240, color: '#f59e0b' },
  { name: 'TVA TEMPORAL LOOM', x: 1860, y: 1180, r: 240, color: '#a855f7' },
];

const INITIAL_AVENGERS: Omit<AvengerUnit, 'vx' | 'vy' | 'hitFlash' | 'attackCooldown'>[] = [
  { id: 'cap', name: 'Captain America', title: 'Cracked Shield', color: '#3b82f6', x: 1860, y: 460, hp: 60, maxHp: 60, defeated: false },
  { id: 'ironman', name: 'Iron Man', title: 'Mk-85 Damaged', color: '#ef4444', x: 540, y: 430, hp: 70, maxHp: 70, defeated: false },
  { id: 'thor', name: 'Thor', title: 'Stormbreaker', color: '#38bdf8', x: 1550, y: 520, hp: 80, maxHp: 80, defeated: false },
  { id: 'strange', name: 'Dr. Strange', title: 'Shattered Mirror', color: '#f59e0b', x: 560, y: 1180, hp: 65, maxHp: 65, defeated: false },
  { id: 'hulk', name: 'Hulk', title: 'Gamma Rage', color: '#22c55e', x: 920, y: 1120, hp: 95, maxHp: 95, defeated: false },
  { id: 'widow', name: 'Black Widow', title: 'Sting Protocol', color: '#f43f5e', x: 1820, y: 1140, hp: 50, maxHp: 50, defeated: false },
];

export function BattleworldGame({ onSelectRepo, onScrollToClassic }: BattleworldGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [collectedAvengers, setCollectedAvengers] = useState<string[]>([]);
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [nearbyRepo, setNearbyRepo] = useState<GitHubRepo | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(
    'WASD / Arrows to move Doom · Click or Space to blast Avengers · Approach Project Beacons to inspect!'
  );

  // Mutable game state ref for 60fps loop
  const gameRef = useRef<{
    doom: { x: number; y: number; vx: number; vy: number; angle: number; dashCd: number; trail: { x: number; y: number }[] };
    keys: Record<string, boolean>;
    mouse: { x: number; y: number; down: boolean };
    avengers: AvengerUnit[];
    projectiles: Projectile[];
    sparks: Spark[];
    nodes: ProjectNode[];
    shake: number;
    nearbyId: number | null;
  } | null>(null);

  // Initialize game state once
  if (!gameRef.current) {
    // Distribute all 25 repos cleanly in rings around the 5 zones
    const nodes: ProjectNode[] = REPOSITORIES.map((repo, i) => {
      const zone = ZONES[i % ZONES.length];
      const slot = Math.floor(i / ZONES.length);
      const angle = (slot / 5) * Math.PI * 2 + (i % 5) * 0.4;
      const dist = 135 + (slot % 2) * 85;
      return {
        repo,
        x: Math.max(120, Math.min(WORLD_W - 120, zone.x + Math.cos(angle) * dist)),
        y: Math.max(120, Math.min(WORLD_H - 120, zone.y + Math.sin(angle) * dist)),
        discovered: false,
      };
    });

    gameRef.current = {
      doom: { x: 1200, y: 800, vx: 0, vy: 0, angle: 0, dashCd: 0, trail: [] },
      keys: {},
      mouse: { x: 0, y: 0, down: false },
      avengers: INITIAL_AVENGERS.map((a) => ({
        ...a,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        hitFlash: 0,
        attackCooldown: 60 + Math.random() * 80,
      })),
      projectiles: [],
      sparks: [],
      nodes,
      shake: 0,
      nearbyId: null,
    };
  }

  const triggerBlast = (targetX?: number, targetY?: number) => {
    const g = gameRef.current;
    if (!g) return;
    soundFx.playClick();
    const angle =
      targetX !== undefined && targetY !== undefined
        ? Math.atan2(targetY - g.doom.y, targetX - g.doom.x)
        : g.doom.angle;
    g.doom.angle = angle;
    g.projectiles.push({
      x: g.doom.x + Math.cos(angle) * 24,
      y: g.doom.y + Math.sin(angle) * 24,
      vx: Math.cos(angle) * 13,
      vy: Math.sin(angle) * 13,
      fromDoom: true,
      color: '#00ff9d',
      life: 70,
    });
    for (let i = 0; i < 6; i++) {
      g.sparks.push({
        x: g.doom.x + Math.cos(angle) * 22,
        y: g.doom.y + Math.sin(angle) * 22,
        vx: Math.cos(angle + (Math.random() - 0.5) * 0.8) * (3 + Math.random() * 4),
        vy: Math.sin(angle + (Math.random() - 0.5) * 0.8) * (3 + Math.random() * 4),
        color: '#00ff9d',
        life: 18,
        size: 2.5,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore movement keys if typing in an input or terminal
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const g = gameRef.current;
      if (!g) return;
      const k = e.key.toLowerCase();
      g.keys[k] = true;

      if (k === ' ' || k === 'f') {
        e.preventDefault();
        triggerBlast();
      } else if (k === 'shift' && g.doom.dashCd <= 0) {
        g.doom.vx += Math.cos(g.doom.angle) * 16;
        g.doom.vy += Math.sin(g.doom.angle) * 16;
        g.doom.dashCd = 35;
        g.shake = 5;
        soundFx.playPortalOpen();
      } else if (k === 'e' && g.nearbyId !== null) {
        const node = g.nodes.find((n) => n.repo.id === g.nearbyId);
        if (node) {
          soundFx.playPortalOpen();
          onSelectRepo(node.repo);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      g.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let animId = 0;

    const loop = () => {
      const g = gameRef.current!;
      const cw = canvas.width;
      const ch = canvas.height;

      // 1. Update Doom movement
      let ax = 0;
      let ay = 0;
      if (g.keys['w'] || g.keys['arrowup']) ay -= 1;
      if (g.keys['s'] || g.keys['arrowdown']) ay += 1;
      if (g.keys['a'] || g.keys['arrowleft']) ax -= 1;
      if (g.keys['d'] || g.keys['arrowright']) ax += 1;

      if (ax !== 0 || ay !== 0) {
        const len = Math.hypot(ax, ay);
        ax /= len;
        ay /= len;
        g.doom.vx += ax * 0.95;
        g.doom.vy += ay * 0.95;
        g.doom.angle = Math.atan2(ay, ax);
      }

      g.doom.vx *= 0.86;
      g.doom.vy *= 0.86;
      g.doom.x = Math.max(40, Math.min(WORLD_W - 40, g.doom.x + g.doom.vx));
      g.doom.y = Math.max(40, Math.min(WORLD_H - 40, g.doom.y + g.doom.vy));
      if (g.doom.dashCd > 0) g.doom.dashCd--;
      if (g.shake > 0) g.shake *= 0.85;

      g.doom.trail.push({ x: g.doom.x, y: g.doom.y });
      if (g.doom.trail.length > 14) g.doom.trail.shift();

      // 2. Camera centered on Doom
      const shakeX = (Math.random() - 0.5) * g.shake;
      const shakeY = (Math.random() - 0.5) * g.shake;
      const camX = Math.max(0, Math.min(WORLD_W - cw, g.doom.x - cw / 2)) + shakeX;
      const camY = Math.max(0, Math.min(WORLD_H - ch, g.doom.y - ch / 2)) + shakeY;

      // 3. Update Avengers
      for (const av of g.avengers) {
        if (av.defeated) continue;
        if (av.hitFlash > 0) av.hitFlash--;

        const dx = g.doom.x - av.x;
        const dy = g.doom.y - av.y;
        const dist = Math.hypot(dx, dy);

        // Engage Doom if within 420px, else patrol
        if (dist < 420 && dist > 90) {
          av.vx += (dx / dist) * 0.14;
          av.vy += (dy / dist) * 0.14;
        } else {
          av.vx += (Math.random() - 0.5) * 0.15;
          av.vy += (Math.random() - 0.5) * 0.15;
        }
        av.vx *= 0.94;
        av.vy *= 0.94;
        av.x = Math.max(60, Math.min(WORLD_W - 60, av.x + av.vx));
        av.y = Math.max(60, Math.min(WORLD_H - 60, av.y + av.vy));

        // Avenger counter-fire
        av.attackCooldown--;
        if (dist < 380 && av.attackCooldown <= 0) {
          av.attackCooldown = 95 + Math.random() * 60;
          const a = Math.atan2(dy, dx);
          g.projectiles.push({
            x: av.x,
            y: av.y,
            vx: Math.cos(a) * 6.5,
            vy: Math.sin(a) * 6.5,
            fromDoom: false,
            color: av.color,
            life: 65,
          });
        }
      }

      // 4. Update Projectiles & Collisions
      for (let i = g.projectiles.length - 1; i >= 0; i--) {
        const p = g.projectiles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        let remove = p.life <= 0 || p.x < 0 || p.x > WORLD_W || p.y < 0 || p.y > WORLD_H;

        if (p.fromDoom && !remove) {
          for (const av of g.avengers) {
            if (av.defeated) continue;
            if (Math.hypot(p.x - av.x, p.y - av.y) < 30) {
              av.hp -= 20;
              av.hitFlash = 8;
              av.vx += p.vx * 0.35;
              av.vy += p.vy * 0.35;
              g.shake = 7;
              remove = true;

              for (let s = 0; s < 10; s++) {
                g.sparks.push({
                  x: av.x,
                  y: av.y,
                  vx: (Math.random() - 0.5) * 8,
                  vy: (Math.random() - 0.5) * 8,
                  color: av.color,
                  life: 24,
                  size: 3,
                });
              }

              if (av.hp <= 0) {
                av.defeated = true;
                soundFx.playIncursionAlert(false);
                setCollectedAvengers((prev) => (prev.includes(av.id) ? prev : [...prev, av.id]));
                setBannerMsg(`AVENGER DEFEATED & COLLECTED: ${av.name.toUpperCase()} (${av.title})!`);
              }
              break;
            }
          }
        } else if (!p.fromDoom && !remove) {
          // Avenger bolt hits Doom -> sparks & slight knockback (Doom is relentless)
          if (Math.hypot(p.x - g.doom.x, p.y - g.doom.y) < 24) {
            g.doom.vx += p.vx * 0.2;
            g.doom.vy += p.vy * 0.2;
            g.shake = 4;
            remove = true;
          }
        }

        if (remove) g.projectiles.splice(i, 1);
      }

      // 5. Update Sparks
      for (let i = g.sparks.length - 1; i >= 0; i--) {
        const s = g.sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life--;
        if (s.life <= 0) g.sparks.splice(i, 1);
      }

      // 6. Check nearby Project Node
      let closestNode: ProjectNode | null = null;
      let minDist = 72;
      for (const n of g.nodes) {
        const d = Math.hypot(g.doom.x - n.x, g.doom.y - n.y);
        if (d < minDist) {
          minDist = d;
          closestNode = n;
        }
      }
      if (closestNode && !closestNode.discovered) {
        closestNode.discovered = true;
        setDiscoveredCount(g.nodes.filter((n) => n.discovered).length);
      }
      const nextId = closestNode ? closestNode.repo.id : null;
      if (nextId !== g.nearbyId) {
        g.nearbyId = nextId;
        setNearbyRepo(closestNode ? closestNode.repo : null);
      }

      // ================= RENDER =================
      ctx.fillStyle = '#030705';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(-camX, -camY);

      // Battleworld Grid
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      const startX = Math.floor(camX / 80) * 80;
      const startY = Math.floor(camY / 80) * 80;
      for (let gx = startX; gx < camX + cw + 80; gx += 80) {
        ctx.beginPath();
        ctx.moveTo(gx, camY);
        ctx.lineTo(gx, camY + ch);
        ctx.stroke();
      }
      for (let gy = startY; gy < camY + ch + 80; gy += 80) {
        ctx.beginPath();
        ctx.moveTo(camX, gy);
        ctx.lineTo(camX + cw, gy);
        ctx.stroke();
      }

      // World Border
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, WORLD_W - 40, WORLD_H - 40);

      // Zones
      for (const z of ZONES) {
        const grad = ctx.createRadialGradient(z.x, z.y, 10, z.x, z.y, z.r);
        grad.addColorStop(0, `${z.color}18`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `${z.color}44`;
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = `${z.color}aa`;
        ctx.font = '700 13px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(z.name, z.x, z.y - z.r + 22);
      }

      // Project Beacons
      for (const n of g.nodes) {
        const isNear = n.repo.id === g.nearbyId;
        ctx.fillStyle = n.discovered ? 'rgba(0, 255, 157, 0.18)' : 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = isNear ? '#00ff9d' : n.discovered ? '#10b981' : '#38bdf8';
        ctx.lineWidth = isNear ? 2.5 : 1.5;

        ctx.beginPath();
        ctx.arc(n.x, n.y, isNear ? 18 : 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isNear ? '#00ff9d' : '#e2e8f0';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(n.repo.name, n.x, n.y + 28);
      }

      // Avengers Units
      for (const av of g.avengers) {
        if (av.defeated) {
          // Fallen / Collected marker
          ctx.strokeStyle = `${av.color}44`;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(av.x, av.y, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = `${av.color}77`;
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${av.name} [CAPTURED]`, av.x, av.y + 4);
          continue;
        }

        // Glow + Body
        ctx.fillStyle = av.hitFlash > 0 ? '#ffffff' : `${av.color}33`;
        ctx.strokeStyle = av.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(av.x, av.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Name & HP Bar
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(av.name, av.x, av.y - 34);

        const barW = 46;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(av.x - barW / 2, av.y - 29, barW, 5);
        ctx.fillStyle = av.color;
        ctx.fillRect(av.x - barW / 2, av.y - 29, (av.hp / av.maxHp) * barW, 5);
      }

      // Doom Cloak Trail
      for (let i = 0; i < g.doom.trail.length; i++) {
        const t = g.doom.trail[i];
        const ratio = (i + 1) / g.doom.trail.length;
        ctx.fillStyle = `rgba(0, 255, 157, ${ratio * 0.25})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 18 * ratio, 0, Math.PI * 2);
        ctx.fill();
      }

      // Doctor Doom Player Avatar
      ctx.save();
      ctx.translate(g.doom.x, g.doom.y);
      ctx.rotate(g.doom.angle);
      // Cloak & Armor Aura
      ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Doom Mask Chevron
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-10, -12);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#00ff9d';
      ctx.font = '800 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DOCTOR DOOM', g.doom.x, g.doom.y - 30);

      // Projectiles & Sparks
      for (const p of g.projectiles) {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.fromDoom ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      for (const s of g.sparks) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.life / 24;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Minimap (Bottom-Right inside Canvas)
      const mmW = 156;
      const mmH = 104;
      const mmX = cw - mmW - 16;
      const mmY = ch - mmH - 16;
      ctx.fillStyle = 'rgba(3, 8, 6, 0.84)';
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
      ctx.lineWidth = 1;
      ctx.fillRect(mmX, mmY, mmW, mmH);
      ctx.strokeRect(mmX, mmY, mmW, mmH);

      for (const n of g.nodes) {
        ctx.fillStyle = n.discovered ? '#00ff9d' : '#38bdf8';
        ctx.fillRect(mmX + (n.x / WORLD_W) * mmW - 1, mmY + (n.y / WORLD_H) * mmH - 1, 2.5, 2.5);
      }
      for (const av of g.avengers) {
        if (av.defeated) continue;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(mmX + (av.x / WORLD_W) * mmW, mmY + (av.y / WORLD_H) * mmH, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mmX + (g.doom.x / WORLD_W) * mmW, mmY + (g.doom.y / WORLD_H) * mmH, 3.5, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onSelectRepo]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const g = gameRef.current;
    if (!canvas || !g) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const camX = Math.max(0, Math.min(WORLD_W - canvas.width, g.doom.x - canvas.width / 2));
    const camY = Math.max(0, Math.min(WORLD_H - canvas.height, g.doom.y - canvas.height / 2));
    triggerBlast(cx + camX, cy + camY);
  };

  // Mobile / Touch Nudge helper
  const nudge = (dx: number, dy: number) => {
    const g = gameRef.current;
    if (!g) return;
    g.doom.vx += dx * 9;
    g.doom.vy += dy * 9;
    g.doom.angle = Math.atan2(dy, dx);
  };

  return (
    <section
      id="arena"
      style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100vh - 70px)',
        minHeight: '560px',
        overflow: 'hidden',
        borderBottom: '1px solid var(--border-bright)',
      }}
    >
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
      />

      {/* Top-Left HUD: Avengers Collection & Discovered Artifacts */}
      <div
        className="doom-panel"
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          padding: '14px 18px',
          maxWidth: '340px',
          pointerEvents: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-bright)', fontFamily: 'var(--font-display)', fontSize: '0.88rem' }}>
          <Trophy size={16} /> BATTLEWORLD ARENA
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
          AVENGERS COLLECTED: <strong style={{ color: '#ef4444' }}>{collectedAvengers.length} / 6</strong>
          <br />
          PROJECTS DISCOVERED: <strong style={{ color: 'var(--accent-bright)' }}>{discoveredCount} / {REPOSITORIES.length}</strong>
        </div>

        {/* Avenger Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
          {INITIAL_AVENGERS.map((a) => {
            const got = collectedAvengers.includes(a.id);
            return (
              <span
                key={a.id}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.64rem',
                  padding: '2px 6px',
                  border: `1px solid ${got ? a.color : 'var(--border)'}`,
                  background: got ? `${a.color}33` : 'rgba(0,0,0,0.4)',
                  color: got ? '#fff' : 'var(--text-muted)',
                }}
              >
                {a.name.split(' ')[0]}
              </span>
            );
          })}
        </div>

        <button
          onClick={onScrollToClassic}
          className="doom-btn doom-btn-ghost"
          style={{ marginTop: '10px', padding: '6px 10px', fontSize: '0.7rem', width: '100%' }}
        >
          Scroll to Full Dossier &amp; Vault
        </button>
      </div>

      {/* Top-Center Live Combat / Controls Banner */}
      {bannerMsg && (
        <div
          className="doom-panel"
          style={{
            position: 'absolute',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 16px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.74rem',
            color: 'var(--accent-bright)',
            textAlign: 'center',
            maxWidth: '90vw',
            pointerEvents: 'none',
          }}
        >
          <Sparkles size={13} style={{ display: 'inline', marginRight: '6px' }} />
          {bannerMsg}
        </div>
      )}

      {/* Nearby Project Pop-Up Card */}
      {nearbyRepo && (
        <div
          className="doom-panel"
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '16px',
            maxWidth: '380px',
            padding: '16px 18px',
            borderColor: 'var(--border-bright)',
            boxShadow: '0 0 36px var(--accent-dim)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent-bright)' }}>
            BEACON LOCKED // {nearbyRepo.code} · {nearbyRepo.language}
          </div>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', marginTop: '4px' }}>
            {nearbyRepo.name}
          </h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '6px', lineHeight: 1.45 }}>
            {nearbyRepo.description || `${nearbyRepo.sector} artifact built in ${nearbyRepo.language}.`}
          </p>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            <button onClick={() => onSelectRepo(nearbyRepo)} className="doom-btn" style={{ padding: '7px 12px', fontSize: '0.72rem' }}>
              <Shield size={13} /> Inspect (E)
            </button>
            <a href={nearbyRepo.html_url} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost" style={{ padding: '7px 12px', fontSize: '0.72rem' }}>
              GitHub <ExternalLink size={12} />
            </a>
            {nearbyRepo.homepage && (
              <a href={nearbyRepo.homepage} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost" style={{ padding: '7px 12px', fontSize: '0.72rem' }}>
                Live <Globe size={12} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* On-Screen Touch / Quick Controls (Bottom Center) */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <button onClick={() => nudge(-1, 0)} className="doom-btn doom-btn-ghost" style={{ padding: '8px 12px', fontSize: '0.72rem' }}>
          ◀
        </button>
        <button onClick={() => nudge(0, -1)} className="doom-btn doom-btn-ghost" style={{ padding: '8px 12px', fontSize: '0.72rem' }}>
          ▲
        </button>
        <button onClick={() => nudge(0, 1)} className="doom-btn doom-btn-ghost" style={{ padding: '8px 12px', fontSize: '0.72rem' }}>
          ▼
        </button>
        <button onClick={() => nudge(1, 0)} className="doom-btn doom-btn-ghost" style={{ padding: '8px 12px', fontSize: '0.72rem' }}>
          ▶
        </button>
        <button onClick={() => triggerBlast()} className="doom-btn" style={{ padding: '8px 14px', fontSize: '0.72rem' }}>
          <Crosshair size={14} /> Blast (Space)
        </button>
        <button
          onClick={() => {
            const g = gameRef.current;
            if (g) {
              g.doom.vx += Math.cos(g.doom.angle) * 16;
              g.doom.vy += Math.sin(g.doom.angle) * 16;
              soundFx.playPortalOpen();
            }
          }}
          className="doom-btn doom-btn-ghost"
          style={{ padding: '8px 12px', fontSize: '0.72rem' }}
        >
          <Zap size={14} /> Dash
        </button>
      </div>
    </section>
  );
}
