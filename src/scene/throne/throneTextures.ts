import * as THREE from 'three';

/**
 * Rich gothic stained-glass lancet window texture inspired by emerald-and-gold cathedral lighting:
 * blazing sunlit gold-white core tapering into deep emerald outer leaded panes with ornate tracery.
 */
export function createStainedGlassTexture(variant: 'center' | 'side' | 'slit' = 'center'): THREE.CanvasTexture {
  const w = variant === 'slit' ? 192 : 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Base deep emerald backlight
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (variant === 'center') {
    bg.addColorStop(0, '#fff4a3');
    bg.addColorStop(0.2, '#b6ff66');
    bg.addColorStop(0.45, '#1fd170');
    bg.addColorStop(0.78, '#0b7847');
    bg.addColorStop(1, '#042619');
  } else if (variant === 'side') {
    bg.addColorStop(0, '#f5ec78');
    bg.addColorStop(0.28, '#29d973');
    bg.addColorStop(0.65, '#0a7346');
    bg.addColorStop(1, '#042116');
  } else {
    bg.addColorStop(0, '#ffbd4a');
    bg.addColorStop(0.32, '#f5da5b');
    bg.addColorStop(0.62, '#14b56c');
    bg.addColorStop(1, '#042c1e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal & vertical stained glass pane tonal variation
  const cols = variant === 'slit' ? 2 : 4;
  const rows = 14;
  const cw = w / cols;
  const ch = h / rows;
  const palette = [
    'rgba(255, 240, 145, 0.28)',
    'rgba(145, 255, 110, 0.22)',
    'rgba(22, 195, 108, 0.26)',
    'rgba(8, 115, 72, 0.3)',
    'rgba(255, 198, 66, 0.24)',
    'rgba(18, 224, 145, 0.16)',
  ];
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const idx = (r * 7 + col * 13) % palette.length;
      ctx.fillStyle = palette[idx];
      ctx.fillRect(col * cw, r * ch, cw, ch);
    }
  }

  // Blazing sunlit central vertical bloom shaft
  const coreX = variant === 'center' ? w * 0.5 : w * 0.5;
  const sun = ctx.createRadialGradient(coreX, h * 0.28, w * 0.04, coreX, h * 0.38, w * 0.92);
  sun.addColorStop(0, 'rgba(255, 255, 225, 0.95)');
  sun.addColorStop(0.28, 'rgba(240, 255, 145, 0.65)');
  sun.addColorStop(0.62, 'rgba(65, 232, 125, 0.2)');
  sun.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Subtle dark leaded horizontal transoms
  ctx.strokeStyle = 'rgba(7, 14, 11, 0.88)';
  for (let r = 1; r < rows; r++) {
    const y = r * ch;
    ctx.lineWidth = r % 3 === 0 ? (variant === 'slit' ? 6 : 12) : (variant === 'slit' ? 2 : 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Delicate organic gothic pointed lancet arches in each vertical bay (no harsh X grids!)
  for (let col = 0; col < cols; col++) {
    const x0 = col * cw;
    const x1 = x0 + cw;
    const xm = x0 + cw * 0.5;

    ctx.strokeStyle = 'rgba(6, 12, 10, 0.9)';
    ctx.lineWidth = variant === 'slit' ? 4 : 7;
    for (let tier = 0; tier < 4; tier++) {
      const yBot = h - tier * (h * 0.24);
      const yTop = yBot - h * 0.22;
      ctx.beginPath();
      ctx.moveTo(x0 + 4, yBot);
      ctx.lineTo(x0 + 4, yTop + cw * 0.65);
      ctx.quadraticCurveTo(x0 + 4, yTop, xm, yTop);
      ctx.quadraticCurveTo(x1 - 4, yTop, x1 - 4, yTop + cw * 0.65);
      ctx.lineTo(x1 - 4, yBot);
      ctx.stroke();

      // Delicate inner trefoil rose highlight at top of each arch
      if (variant !== 'slit') {
        ctx.fillStyle = tier % 2 === 0 ? 'rgba(255, 224, 96, 0.36)' : 'rgba(130, 255, 165, 0.28)';
        ctx.beginPath();
        ctx.arc(xm, yTop + cw * 0.34, cw * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(6, 12, 10, 0.72)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }

  // Tall heavy stone mullions dividing lancets
  ctx.strokeStyle = '#060c0a';
  ctx.lineWidth = variant === 'slit' ? 7 : 18;
  for (let col = 0; col <= cols; col++) {
    ctx.beginPath();
    ctx.moveTo(col * cw, 0);
    ctx.lineTo(col * cw, h);
    ctx.stroke();
  }

  // Sweeping gothic pointed outer stone arch frame
  ctx.lineWidth = variant === 'slit' ? 12 : 28;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.24);
  ctx.quadraticCurveTo(0, 0, w * 0.5, 0);
  ctx.quadraticCurveTo(w, 0, w, h * 0.24);
  ctx.lineTo(w, h);
  ctx.stroke();

  // Warm gold vignette at bottom stone edge
  const edgeDark = ctx.createLinearGradient(0, h * 0.85, 0, h);
  edgeDark.addColorStop(0, 'rgba(0,0,0,0)');
  edgeDark.addColorStop(1, 'rgba(4, 10, 8, 0.68)');
  ctx.fillStyle = edgeDark;
  ctx.fillRect(0, h * 0.85, w, h * 0.15);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Dark obsidian-emerald veined marble tile floor with subtle inlaid gold borders */
export function createMarbleFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#050807';
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const ts = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const checker = (tx + ty) % 2 === 0;
      const g = ctx.createLinearGradient(tx * ts, ty * ts, (tx + 1) * ts, (ty + 1) * ts);
      if (checker) {
        g.addColorStop(0, '#0a100e');
        g.addColorStop(0.5, '#121916');
        g.addColorStop(1, '#070b0a');
      } else {
        g.addColorStop(0, '#0e1310');
        g.addColorStop(0.5, '#181c17');
        g.addColorStop(1, '#080b09');
      }
      ctx.fillStyle = g;
      ctx.fillRect(tx * ts + 2, ty * ts + 2, ts - 4, ts - 4);

      // Organic branching marble veins
      const seed = tx * 19 + ty * 37;
      for (let v = 0; v < 3; v++) {
        ctx.strokeStyle = v === 0 ? 'rgba(182, 162, 112, 0.11)' : 'rgba(110, 165, 132, 0.1)';
        ctx.lineWidth = v === 0 ? 1.8 : 1.1;
        ctx.beginPath();
        let vx = tx * ts + ((seed + v * 53) % (ts - 40)) + 20;
        let vy = ty * ts;
        ctx.moveTo(vx, vy);
        for (let step = 1; step <= 6; step++) {
          vx += Math.sin(seed + v * 4.1 + step * 1.3) * 32;
          vy += ts / 6;
          ctx.lineTo(Math.max(tx * ts + 4, Math.min((tx + 1) * ts - 4, vx)), vy);
        }
        ctx.stroke();
      }
    }
  }

  // Crisp subtle antique-gold tile inlay grout lines
  ctx.strokeStyle = 'rgba(205, 162, 74, 0.28)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * ts, 0);
    ctx.lineTo(i * ts, size);
    ctx.moveTo(0, i * ts);
    ctx.lineTo(size, i * ts);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  tex.anisotropy = 8;
  return tex;
}

/** Razor-sharp crackling concentric emerald fire-lightning floor rings */
export function createRitualRingTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const rings = [
    { r: 472, w: 3, glow: 22, count: 90, amp: 14 },
    { r: 356, w: 4, glow: 26, count: 76, amp: 18 },
    { r: 244, w: 2.5, glow: 18, count: 56, amp: 12 },
  ];

  rings.forEach(({ r, w, glow, count, amp }, idx) => {
    // Base thin emerald arc
    ctx.strokeStyle = idx === 1 ? 'rgba(82, 255, 140, 0.85)' : 'rgba(42, 232, 118, 0.6)';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp jagged lightning/fire wisps tracing the ring circumference
    ctx.strokeStyle = 'rgba(180, 255, 165, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let s = 0; s <= 180; s++) {
      const a = (s / 180) * Math.PI * 2;
      const jitter = Math.sin(a * 17 + idx * 3) * (amp * 0.45) + (Math.random() - 0.5) * amp;
      const px = cx + Math.cos(a) * (r + jitter);
      const py = cy + Math.sin(a) * (r + jitter);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Sharp white-hot emerald spark nodes erupting along the perimeter
    for (let i = 0; i < count; i++) {
      if (Math.random() < 0.25) continue;
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
      const wobble = (Math.random() - 0.5) * (amp * 1.1);
      const px = cx + Math.cos(a) * (r + wobble);
      const py = cy + Math.sin(a) * (r + wobble);
      const rad = 5 + Math.random() * glow;
      const g = ctx.createRadialGradient(px, py, 0.5, px, py, rad);
      g.addColorStop(0, 'rgba(245, 255, 215, 0.98)');
      g.addColorStop(0.22, 'rgba(72, 255, 140, 0.72)');
      g.addColorStop(0.55, 'rgba(16, 185, 92, 0.24)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Soft elongated vertical light reflection pool mimicking wet marble reflections */
export function createFloorReflectionTexture(colorHex = 'emerald'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 256, 8, 128, 256, 250);
  if (colorHex === 'gold') {
    g.addColorStop(0, 'rgba(255, 224, 118, 0.36)');
    g.addColorStop(0.42, 'rgba(218, 165, 58, 0.14)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    g.addColorStop(0, 'rgba(165, 255, 145, 0.34)');
    g.addColorStop(0.42, 'rgba(32, 212, 118, 0.14)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Ornate gilded baroque filigree trim wrapping the cathedral's inner lancet pillars */
export function createGoldFiligreeTexture(): THREE.CanvasTexture {
  const w = 160;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1c1406';
  ctx.fillRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#5a3a0e');
  grad.addColorStop(0.25, '#d99e2e');
  grad.addColorStop(0.5, '#ffe685');
  grad.addColorStop(0.75, '#c98e24');
  grad.addColorStop(1, '#472d0a');
  ctx.fillStyle = grad;
  ctx.fillRect(10, 0, w - 20, h);

  ctx.strokeStyle = '#160f04';
  ctx.lineWidth = 6;
  for (let y = 0; y < h; y += 80) {
    ctx.strokeRect(20, y + 6, w - 40, 68);
    // Pointed diamond medallion inside each relief panel
    ctx.beginPath();
    ctx.moveTo(w / 2, y + 14);
    ctx.lineTo(w - 30, y + 40);
    ctx.lineTo(w / 2, y + 66);
    ctx.lineTo(30, y + 40);
    ctx.closePath();
    ctx.stroke();

    // Glowing gold-emerald jewel center
    const jg = ctx.createRadialGradient(w / 2, y + 40, 2, w / 2, y + 40, 14);
    jg.addColorStop(0, '#fff9c4');
    jg.addColorStop(0.6, '#d89b2b');
    jg.addColorStop(1, '#261805');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.arc(w / 2, y + 40, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Heavy dark emerald velvet woven drape texture with vertical cloth folds */
export function createVelvetTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#04120c');
  grad.addColorStop(0.18, '#0c3020');
  grad.addColorStop(0.35, '#05170f');
  grad.addColorStop(0.55, '#0f3825');
  grad.addColorStop(0.75, '#04140d');
  grad.addColorStop(0.9, '#0d3121');
  grad.addColorStop(1, '#04110b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven sheen grain
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 118, 82, 0.06)' : 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 18);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Sculpted dark forged titanium iron monarch mask with sharp glowing emerald eyes & respirator grille */
export function createMonarchMaskTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Dark forged gunmetal-iron contour gradient (keeps detail crisp under backlight)
  const metal = ctx.createRadialGradient(size * 0.5, size * 0.42, 40, size * 0.5, size * 0.5, size * 0.65);
  metal.addColorStop(0, '#9fa8b2');
  metal.addColorStop(0.45, '#59636e');
  metal.addColorStop(0.8, '#2b3239');
  metal.addColorStop(1, '#15191d');
  ctx.fillStyle = metal;
  ctx.fillRect(0, 0, size, size);

  // Subtle vertical brushed-iron micro-scratches
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 24 + Math.random() * 64);
  }

  // Sculpted vertical nose ridge bevel
  const nose = ctx.createLinearGradient(size * 0.42, 0, size * 0.58, 0);
  nose.addColorStop(0, 'rgba(0,0,0,0.45)');
  nose.addColorStop(0.42, 'rgba(220,232,242,0.22)');
  nose.addColorStop(0.58, 'rgba(255,255,255,0.08)');
  nose.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.fillStyle = nose;
  ctx.fillRect(size * 0.43, size * 0.28, size * 0.14, size * 0.32);

  // Heavy furrowed steel brow shadow ridge
  ctx.strokeStyle = '#090d10';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(54, 152);
  ctx.lineTo(256, 210);
  ctx.lineTo(458, 152);
  ctx.stroke();

  // Deep dark recessed eye sockets
  ctx.fillStyle = '#030605';
  ctx.beginPath();
  ctx.moveTo(82, 178);
  ctx.lineTo(222, 208);
  ctx.lineTo(208, 250);
  ctx.lineTo(94, 228);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(430, 178);
  ctx.lineTo(290, 208);
  ctx.lineTo(304, 250);
  ctx.lineTo(418, 228);
  ctx.closePath();
  ctx.fill();

  // Menacing narrow glowing emerald eye slits
  const drawEye = (pts: [number, number][]) => {
    ctx.shadowColor = '#3be8a0';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#36f5a4';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e8fff5';
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + 8, pts[0][1] + 5);
    ctx.lineTo(pts[1][0] - 8, pts[1][1] + 5);
    ctx.lineTo(pts[2][0] - 8, pts[2][1] - 3);
    ctx.lineTo(pts[3][0] + 8, pts[3][1] - 3);
    ctx.closePath();
    ctx.fill();
  };
  drawEye([[106, 200], [210, 218], [202, 232], [116, 216]]);
  drawEye([[406, 200], [302, 218], [310, 232], [396, 216]]);

  // Angular cheekbone contour plates
  ctx.strokeStyle = 'rgba(6, 9, 12, 0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(54, 278);
  ctx.lineTo(156, 304);
  ctx.moveTo(458, 278);
  ctx.lineTo(356, 304);
  ctx.stroke();

  // Heavy recessed iron jawplate & vertical respirator grille slots
  ctx.fillStyle = '#14181b';
  ctx.fillRect(138, 322, 236, 124);
  ctx.strokeStyle = '#606b75';
  ctx.lineWidth = 6;
  ctx.strokeRect(138, 322, 236, 124);

  ctx.fillStyle = '#030506';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(156 + i * 31, 338, 15, 92);
  }

  // Subtle recessed forged rivets
  ctx.fillStyle = '#0c1013';
  [
    [52, 112],
    [460, 112],
    [98, 352],
    [414, 352],
    [98, 424],
    [414, 424],
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft volumetric god-ray beam texture pouring diagonally from stained glass */
export function createGodRayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(235, 255, 138, 0.42)');
  grad.addColorStop(0.35, 'rgba(110, 240, 145, 0.2)');
  grad.addColorStop(0.75, 'rgba(32, 178, 102, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;

  // Feathered soft edges horizontally via alpha mask
  ctx.fillRect(0, 0, 256, 512);
  ctx.globalCompositeOperation = 'destination-in';
  const hMask = ctx.createLinearGradient(0, 0, 256, 0);
  hMask.addColorStop(0, 'rgba(0,0,0,0)');
  hMask.addColorStop(0.24, 'rgba(0,0,0,0.85)');
  hMask.addColorStop(0.5, 'rgba(0,0,0,1)');
  hMask.addColorStop(0.76, 'rgba(0,0,0,0.85)');
  hMask.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hMask;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Tall flickering teardrop brazier flame plume (replaces round orange balls!) */
export function createFlamePlumeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(64, 16);
  ctx.bezierCurveTo(106, 98, 118, 178, 64, 242);
  ctx.bezierCurveTo(10, 178, 22, 98, 64, 16);
  ctx.closePath();
  const g = ctx.createRadialGradient(64, 186, 6, 64, 148, 108);
  g.addColorStop(0, 'rgba(255, 252, 212, 1)');
  g.addColorStop(0.28, 'rgba(255, 198, 72, 0.92)');
  g.addColorStop(0.62, 'rgba(228, 92, 22, 0.56)');
  g.addColorStop(1, 'rgba(180, 42, 8, 0)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
