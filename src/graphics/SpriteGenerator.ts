import { makeCanvas, outlineRegion, pixelEllipse, pixelLine, px } from './PixelArt';

export interface SheetSpec {
  key: string;
  canvas: HTMLCanvasElement;
  frameWidth: number;
  frameHeight: number;
}

/* ============================================================
 *  WARRIOR SPRITE SHEET (48x48 per frame, facing RIGHT)
 *  Frame layout:
 *   0-3:   idle (4)
 *   4-9:   walk (6)
 *   10-15: run (6)
 *   16-17: jump (2)
 *   18-19: fall (2)
 *   20-23: attack (4)
 *   24-25: hurt (2)
 *   26-30: death (5)
 * ============================================================ */
function drawWarriorFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  pose: {
    bobY?: number;
    leanX?: number;
    legL?: number;
    legR?: number;
    legLY?: number;
    legRY?: number;
    capeSwing?: number;
    capeLift?: number;
    swordMode?: 'idle' | 'run' | 'jump' | 'windup' | 'slash' | 'follow' | 'hurt';
    shieldOffset?: number;
    hurt?: boolean;
    deathPhase?: number;
  }
): void {
  const C = {
    hairDark: '#2b1b12',
    hairMid: '#4a2e1d',
    hairLight: '#6e452b',
    skin: '#e8b992',
    skinShadow: '#c78f6a',
    eye: '#1b141a',
    steelLight: '#dce6f2',
    steelMid: '#98a9bf',
    steelDark: '#5b6c84',
    steelDeep: '#3a4659',
    gold: '#f0c451',
    goldDark: '#a87424',
    capeLight: '#d93d3d',
    capeMid: '#a8222a',
    capeDark: '#6b111c',
    leather: '#5c3824',
    leatherLight: '#805035',
    bladeLight: '#f4f9ff',
    bladeMid: '#bdd0e3',
    bladeDark: '#748da8',
  };

  if (pose.deathPhase !== undefined) {
    const p = pose.deathPhase; // 0..4
    const drop = [0, 5, 11, 17, 20][p];
    const tilt = [0, 4, 9, 14, 17][p];
    // Cape spread on ground
    if (p >= 2) {
      px(ctx, ox + 10 - p, oy + 40, 26 + p * 2, 5, C.capeDark);
      px(ctx, ox + 12 - p, oy + 39, 22 + p, 4, C.capeMid);
    }
    // Fallen body
    if (p < 4) {
      // Legs
      px(ctx, ox + 18 - p, oy + 38, 6, 7 - p, C.steelDark);
      px(ctx, ox + 25 - p, oy + 38, 6, 7 - p, C.steelMid);
      // Torso
      px(ctx, ox + 17 + Math.floor(tilt * 0.2), oy + 22 + drop, 12, 12, C.steelMid);
      px(ctx, ox + 18 + Math.floor(tilt * 0.2), oy + 22 + drop, 10, 4, C.steelLight);
      px(ctx, ox + 17 + Math.floor(tilt * 0.2), oy + 30 + drop, 12, 2, C.leather);
      // Head
      px(ctx, ox + 18 + Math.floor(tilt * 0.45), oy + 12 + drop, 10, 9, C.skin);
      px(ctx, ox + 17 + Math.floor(tilt * 0.45), oy + 9 + drop, 12, 5, C.hairMid);
      px(ctx, ox + 18 + Math.floor(tilt * 0.45), oy + 10 + drop, 8, 2, C.hairLight);
      // Sword dropped
      pixelLine(ctx, ox + 28 + p, oy + 34 + Math.min(8, drop * 0.4), ox + 40 + p * 0.5, oy + 39, C.bladeMid, 2);
      px(ctx, ox + 27 + p, oy + 32 + Math.min(8, drop * 0.4), 3, 4, C.gold);
    } else {
      // Fully collapsed knight
      px(ctx, ox + 10, oy + 39, 10, 4, C.steelDark);
      px(ctx, ox + 18, oy + 37, 13, 6, C.steelMid);
      px(ctx, ox + 19, oy + 37, 11, 2, C.steelLight);
      px(ctx, ox + 30, oy + 36, 8, 6, C.skinShadow);
      px(ctx, ox + 30, oy + 34, 9, 4, C.hairDark);
      px(ctx, ox + 22, oy + 39, 6, 4, C.capeLight);
      // Sword resting flat
      px(ctx, ox + 28, oy + 42, 16, 2, C.bladeLight);
      px(ctx, ox + 27, oy + 41, 2, 4, C.gold);
      // Shield tilted
      px(ctx, ox + 12, oy + 35, 8, 8, C.steelDark);
      px(ctx, ox + 13, oy + 36, 6, 6, C.capeMid);
      px(ctx, ox + 15, oy + 36, 2, 6, C.gold);
    }
    outlineRegion(ctx, ox, oy, 48, 48);
    return;
  }

  const bob = pose.bobY ?? 0;
  const lean = pose.leanX ?? 0;
  const cx = ox + 24 + lean;
  const cy = oy + 12 + bob;
  const capeS = pose.capeSwing ?? 0;
  const capeL = pose.capeLift ?? 0;

  // 1) Flowing red cape (behind body)
  for (let row = 0; row < 19; row++) {
    const t = row / 18;
    const width = 6 + Math.round(t * 7);
    const sway = Math.round(Math.pow(t, 1.35) * (capeS + 6));
    const liftY = Math.round(Math.pow(t, 1.5) * capeL);
    const ry = cy + 9 + row - liftY;
    const rx = cx - 4 - sway - Math.floor(width * 0.55);
    px(ctx, rx, ry, width, 2, C.capeDark);
    px(ctx, rx + 1, ry, Math.max(2, width - 2), 1, t < 0.45 ? C.capeLight : C.capeMid);
  }
  // Cape tattered bottom edge
  const capeTipX = cx - 10 - capeS;
  const capeTipY = cy + 27 - capeL;
  px(ctx, capeTipX - 3, capeTipY, 3, 2, C.capeDark);
  px(ctx, capeTipX + 2, capeTipY + 1, 3, 2, C.capeMid);

  // 2) Back leg (left leg)
  const legLX = cx - 4 + (pose.legL ?? 0);
  const legLY = cy + 22 + (pose.legLY ?? 0);
  px(ctx, legLX, legLY, 4, 6, C.steelDeep);
  px(ctx, legLX, legLY + 6, 4, 5, C.leather);
  px(ctx, legLX, legLY + 9, 6, 3, C.leather);
  px(ctx, legLX + 1, legLY + 1, 2, 3, C.steelDark);

  // 3) Sword (drawn behind torso in windup, otherwise front)
  const drawSword = () => {
    const mode = pose.swordMode ?? 'idle';
    if (mode === 'windup') {
      // Sword raised back overhead
      pixelLine(ctx, cx - 2, cy + 6, cx - 14, cy - 6, C.bladeDark, 3);
      pixelLine(ctx, cx - 2, cy + 5, cx - 14, cy - 7, C.bladeLight, 2);
      px(ctx, cx - 4, cy + 6, 6, 2, C.gold);
      px(ctx, cx - 1, cy + 8, 2, 4, C.leather);
    } else if (mode === 'slash') {
      // Wide horizontal-forward lunge slash
      px(ctx, cx + 6, cy + 13, 20, 4, C.bladeDark);
      px(ctx, cx + 7, cy + 14, 19, 2, C.bladeLight);
      px(ctx, cx + 25, cy + 14, 2, 1, '#ffffff');
      px(ctx, cx + 5, cy + 11, 2, 8, C.gold);
      px(ctx, cx + 2, cy + 14, 4, 2, C.leather);
      // Motion glint
      px(ctx, cx + 10, cy + 12, 10, 1, '#ffffff');
    } else if (mode === 'follow') {
      pixelLine(ctx, cx + 6, cy + 18, cx + 18, cy + 28, C.bladeMid, 3);
      pixelLine(ctx, cx + 7, cy + 17, cx + 19, cy + 27, C.bladeLight, 1);
      px(ctx, cx + 4, cy + 16, 5, 2, C.gold);
    } else if (mode === 'run') {
      pixelLine(ctx, cx + 5, cy + 17, cx - 6, cy + 25, C.bladeMid, 2);
      pixelLine(ctx, cx + 5, cy + 16, cx - 6, cy + 24, C.bladeLight, 1);
      px(ctx, cx + 3, cy + 15, 4, 3, C.gold);
    } else if (mode === 'jump') {
      pixelLine(ctx, cx + 5, cy + 14, cx + 16, cy + 4, C.bladeMid, 3);
      pixelLine(ctx, cx + 6, cy + 13, cx + 17, cy + 3, C.bladeLight, 1);
      px(ctx, cx + 3, cy + 12, 5, 2, C.gold);
    } else if (mode === 'hurt') {
      pixelLine(ctx, cx + 5, cy + 18, cx + 14, cy + 24, C.bladeDark, 2);
      px(ctx, cx + 4, cy + 16, 3, 3, C.gold);
    } else {
      // Idle / walk: sword held angled up-right slightly
      pixelLine(ctx, cx + 6, cy + 16, cx + 15, cy + 6, C.bladeMid, 3);
      pixelLine(ctx, cx + 7, cy + 15, cx + 15, cy + 6, C.bladeLight, 1);
      px(ctx, cx + 4, cy + 14, 5, 2, C.gold);
      px(ctx, cx + 2, cy + 15, 3, 2, C.leather);
    }
  };

  if (pose.swordMode === 'windup') {
    drawSword();
  }

  // 4) Front leg (right leg)
  const legRX = cx + 1 + (pose.legR ?? 0);
  const legRY = cy + 22 + (pose.legRY ?? 0);
  px(ctx, legRX, legRY, 5, 6, C.steelMid);
  px(ctx, legRX + 1, legRY, 3, 2, C.steelLight);
  px(ctx, legRX, legRY + 6, 5, 5, C.leatherLight);
  px(ctx, legRX, legRY + 9, 7, 3, C.leather);
  px(ctx, legRX + 2, legRY + 10, 4, 1, C.leatherLight);

  // 5) Torso (Steel breastplate + tunic)
  px(ctx, cx - 5, cy + 9, 11, 13, C.steelDark);
  px(ctx, cx - 4, cy + 9, 9, 11, C.steelMid);
  px(ctx, cx - 3, cy + 10, 7, 4, C.steelLight);
  // Subtle crimson surcoat stripe at waist
  px(ctx, cx - 2, cy + 18, 5, 5, C.capeMid);
  px(ctx, cx - 1, cy + 19, 3, 4, C.capeLight);
  // Belt + golden buckle
  px(ctx, cx - 5, cy + 18, 11, 2, C.leather);
  px(ctx, cx - 1, cy + 18, 3, 2, C.gold);
  // Cape clasp
  px(ctx, cx - 3, cy + 9, 7, 2, C.capeLight);
  px(ctx, cx + 1, cy + 9, 2, 2, C.gold);

  // 6) Pauldrons (shoulders)
  px(ctx, cx - 6, cy + 8, 4, 5, C.steelMid);
  px(ctx, cx - 5, cy + 8, 3, 2, C.steelLight);
  px(ctx, cx + 3, cy + 8, 5, 5, C.steelMid);
  px(ctx, cx + 4, cy + 8, 3, 2, C.steelLight);

  // 7) Head (male warrior with dark brown hair, determined expression)
  px(ctx, cx - 4, cy + 1, 9, 8, C.skin);
  px(ctx, cx - 4, cy + 6, 8, 3, C.skinShadow);
  // Eye + brow
  if (pose.hurt) {
    px(ctx, cx + 1, cy + 4, 3, 1, C.eye);
  } else {
    px(ctx, cx + 2, cy + 4, 2, 2, C.eye);
    px(ctx, cx + 2, cy + 4, 1, 1, '#ffffff');
    px(ctx, cx + 1, cy + 3, 4, 1, C.hairDark);
  }
  // Dark brown layered hair
  px(ctx, cx - 5, cy - 2, 10, 4, C.hairMid);
  px(ctx, cx - 4, cy - 3, 8, 2, C.hairLight);
  px(ctx, cx - 6, cy, 3, 6, C.hairDark);
  px(ctx, cx - 5, cy + 1, 2, 4, C.hairMid);
  // Hair bangs on forehead
  px(ctx, cx + 1, cy + 1, 3, 2, C.hairMid);
  px(ctx, cx + 4, cy + 1, 2, 2, C.hairDark);
  // Steel brow band
  px(ctx, cx - 4, cy + 1, 8, 1, C.steelLight);

  // 8) Shield (heraldic medieval shield held slightly back-left)
  const shX = cx - 8 + (pose.shieldOffset ?? 0);
  const shY = cy + 11;
  px(ctx, shX, shY, 7, 8, C.steelDark);
  px(ctx, shX + 1, shY + 1, 5, 6, C.capeMid);
  px(ctx, shX + 3, shY + 1, 1, 6, C.gold);
  px(ctx, shX + 1, shY + 3, 5, 1, C.gold);
  px(ctx, shX + 1, shY, 5, 1, C.steelLight);
  px(ctx, shX + 2, shY + 8, 3, 2, C.steelDark);
  px(ctx, shX + 3, shY + 9, 1, 1, C.steelMid);

  // 9) Front sword
  if (pose.swordMode !== 'windup') {
    drawSword();
  }

  // Gauntlet hand gripping sword
  if (pose.swordMode === 'slash') {
    px(ctx, cx + 3, cy + 13, 3, 3, C.steelMid);
  } else if (pose.swordMode !== 'windup') {
    px(ctx, cx + 3, cy + 14, 3, 3, C.steelMid);
  }

  outlineRegion(ctx, ox, oy, 48, 48);
}

export function generateWarriorSheet(): SheetSpec {
  const fw = 48;
  const fh = 48;
  const total = 31;
  const [canvas, ctx] = makeCanvas(fw * total, fh);

  // Idle (0..3)
  [0, 1, 0, -1].forEach((b, i) => {
    drawWarriorFrame(ctx, i * fw, 0, {
      bobY: b > 0 ? 1 : 0,
      capeSwing: i % 2 === 0 ? 1 : 3,
      swordMode: 'idle',
    });
  });

  // Walk (4..9)
  const walkLegs = [
    { l: -4, r: 4, ly: 0, ry: -1, b: 0 },
    { l: -2, r: 2, ly: 0, ry: 0, b: 1 },
    { l: 2, r: -2, ly: -1, ry: 0, b: 0 },
    { l: 4, r: -4, ly: 0, ry: -1, b: 0 },
    { l: 2, r: -2, ly: 0, ry: 0, b: 1 },
    { l: -2, r: 2, ly: -1, ry: 0, b: 0 },
  ];
  walkLegs.forEach((w, i) => {
    drawWarriorFrame(ctx, (4 + i) * fw, 0, {
      bobY: w.b,
      leanX: 1,
      legL: w.l,
      legR: w.r,
      legLY: w.ly,
      legRY: w.ry,
      capeSwing: 3 + (i % 3),
      swordMode: 'idle',
    });
  });

  // Run (10..15)
  const runLegs = [
    { l: -6, r: 6, ly: -2, ry: 0, b: -1 },
    { l: -3, r: 4, ly: 0, ry: -1, b: 1 },
    { l: 4, r: -5, ly: 0, ry: -2, b: -1 },
    { l: 6, r: -6, ly: -2, ry: 0, b: -1 },
    { l: 3, r: -4, ly: 0, ry: -1, b: 1 },
    { l: -4, r: 5, ly: 0, ry: -2, b: -1 },
  ];
  runLegs.forEach((r, i) => {
    drawWarriorFrame(ctx, (10 + i) * fw, 0, {
      bobY: r.b,
      leanX: 3,
      legL: r.l,
      legR: r.r,
      legLY: r.ly,
      legRY: r.ry,
      capeSwing: 7 + (i % 2) * 2,
      capeLift: 3,
      swordMode: 'run',
    });
  });

  // Jump (16..17)
  drawWarriorFrame(ctx, 16 * fw, 0, {
    bobY: -2,
    leanX: 1,
    legL: -3,
    legR: 3,
    legLY: -2,
    legRY: -4,
    capeSwing: 4,
    capeLift: -3,
    swordMode: 'jump',
  });
  drawWarriorFrame(ctx, 17 * fw, 0, {
    bobY: -3,
    leanX: 2,
    legL: -2,
    legR: 4,
    legLY: -1,
    legRY: -4,
    capeSwing: 5,
    capeLift: -4,
    swordMode: 'jump',
  });

  // Fall (18..19)
  drawWarriorFrame(ctx, 18 * fw, 0, {
    bobY: 0,
    legL: -3,
    legR: 2,
    legLY: 0,
    legRY: -2,
    capeSwing: 3,
    capeLift: 7,
    swordMode: 'idle',
  });
  drawWarriorFrame(ctx, 19 * fw, 0, {
    bobY: 1,
    legL: -2,
    legR: 3,
    legLY: -1,
    legRY: 0,
    capeSwing: 5,
    capeLift: 9,
    swordMode: 'idle',
  });

  // Attack (20..23)
  drawWarriorFrame(ctx, 20 * fw, 0, {
    bobY: 0,
    leanX: -2,
    legL: -2,
    legR: 2,
    capeSwing: 2,
    swordMode: 'windup',
    shieldOffset: 2,
  });
  drawWarriorFrame(ctx, 21 * fw, 0, {
    bobY: 1,
    leanX: 4,
    legL: -4,
    legR: 5,
    capeSwing: 8,
    swordMode: 'slash',
    shieldOffset: -2,
  });
  drawWarriorFrame(ctx, 22 * fw, 0, {
    bobY: 1,
    leanX: 3,
    legL: -3,
    legR: 4,
    capeSwing: 6,
    swordMode: 'slash',
    shieldOffset: -1,
  });
  drawWarriorFrame(ctx, 23 * fw, 0, {
    bobY: 0,
    leanX: 1,
    legL: -1,
    legR: 2,
    capeSwing: 3,
    swordMode: 'follow',
  });

  // Hurt (24..25)
  drawWarriorFrame(ctx, 24 * fw, 0, {
    bobY: -1,
    leanX: -3,
    legL: -2,
    legR: 3,
    capeSwing: -2,
    swordMode: 'hurt',
    hurt: true,
  });
  drawWarriorFrame(ctx, 25 * fw, 0, {
    bobY: 1,
    leanX: -2,
    legL: -1,
    legR: 2,
    capeSwing: 0,
    swordMode: 'hurt',
    hurt: true,
  });

  // Death (26..30)
  for (let p = 0; p < 5; p++) {
    drawWarriorFrame(ctx, (26 + p) * fw, 0, { deathPhase: p });
  }

  return { key: 'warrior', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  SWORD SLASH EFFECT (56x48, 4 frames)
 * ============================================================ */
export function generateSlashSheet(): SheetSpec {
  const fw = 56;
  const fh = 48;
  const [canvas, ctx] = makeCanvas(fw * 4, fh);

  const drawArc = (frame: number, alpha: number, startAngle: number, endAngle: number, thickness: number) => {
    const ox = frame * fw + 8;
    const oy = 24;
    ctx.save();
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const dx = x - ox;
        const dy = y - oy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const ang = Math.atan2(dy, dx);
        if (ang >= startAngle && ang <= endAngle && dist >= 22 - thickness && dist <= 34) {
          const edge = Math.abs(dist - (28 - thickness * 0.25)) / (thickness * 0.65);
          if (edge <= 1.2) {
            if (edge < 0.35 && frame < 3) {
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            } else if (edge < 0.72) {
              ctx.fillStyle = `rgba(170, 224, 255, ${alpha * 0.9})`;
            } else {
              ctx.fillStyle = `rgba(92, 160, 235, ${alpha * 0.6})`;
            }
            ctx.fillRect(frame * fw + x - frame * fw, y, 1, 1);
          }
        }
      }
    }
    ctx.restore();
  };

  const drawArcLocal = (frame: number, alpha: number, rOuter: number, rInner: number, a0: number, a1: number) => {
    const fx = frame * fw;
    const cx = 8;
    const cy = 24;
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < rInner || dist > rOuter) continue;
        const ang = Math.atan2(dy, dx);
        if (ang < a0 || ang > a1) continue;
        const t = (dist - rInner) / Math.max(1, rOuter - rInner);
        if (t > 0.68 && frame <= 2) {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        } else if (t > 0.35) {
          ctx.fillStyle = `rgba(182, 230, 255, ${alpha * 0.92})`;
        } else {
          ctx.fillStyle = `rgba(104, 174, 240, ${alpha * 0.55})`;
        }
        ctx.fillRect(fx + x, y, 1, 1);
      }
    }
    // Spark tips
    if (frame <= 1) {
      px(ctx, fx + 40, 12, 2, 2, '#fff9d6');
      px(ctx, fx + 44, 26, 2, 2, '#ffffff');
    }
  };

  void drawArc;
  drawArcLocal(0, 0.95, 36, 24, -1.05, 0.35);
  drawArcLocal(1, 1.0, 42, 23, -0.95, 0.85);
  drawArcLocal(2, 0.72, 40, 27, -0.35, 0.95);
  drawArcLocal(3, 0.38, 36, 30, 0.15, 0.95);

  return { key: 'slash_fx', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  SKELETON WARRIOR (44x48 per frame, facing RIGHT)
 *   0-3: idle/walk (4)
 *   4-6: attack (3)
 *   7:   hurt (1)
 *   8-11: death (4)
 * ============================================================ */
function drawSkeletonWarriorFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  legStep: number,
  swordPose: 'walk' | 'windup' | 'slash' | 'hurt',
  deathPhase?: number
): void {
  const C = {
    boneLight: '#ede7d5',
    boneMid: '#cfc5aa',
    boneDark: '#8f846b',
    socket: '#18111c',
    eyeGlow: '#ff5252',
    rustLight: '#b36b43',
    rustDark: '#6b3b24',
    cloth: '#4d2b3b',
    clothLight: '#733f56',
    bladeMid: '#9498a0',
    bladeRust: '#8a5233',
  };

  if (deathPhase !== undefined) {
    if (deathPhase === 0) {
      drawSkeletonWarriorFrame(ctx, ox, oy, 0, 'hurt');
      return;
    }
    const fall = deathPhase * 6;
    // Scattering bones
    px(ctx, ox + 16 + deathPhase * 2, oy + 20 + fall, 9, 8, C.boneMid);
    px(ctx, ox + 17 + deathPhase * 2, oy + 20 + fall, 7, 3, C.boneLight);
    px(ctx, ox + 19 + deathPhase * 2, oy + 23 + fall, 2, 2, C.socket);
    px(ctx, ox + 22 + deathPhase * 2, oy + 23 + fall, 2, 2, C.socket);
    px(ctx, ox + 10 - deathPhase, oy + 36 + Math.min(6, deathPhase * 2), 9, 3, C.boneMid);
    px(ctx, ox + 24 + deathPhase, oy + 38, 10, 3, C.boneDark);
    px(ctx, ox + 14, oy + 40, 14, 3, C.cloth);
    px(ctx, ox + 27, oy + 41, 12, 2, C.bladeRust);
    outlineRegion(ctx, ox, oy, 44, 48);
    return;
  }

  const cx = ox + 22;
  const cy = oy + 12;

  // Legs
  px(ctx, cx - 4 + legStep, cy + 23, 3, 10, C.boneDark);
  px(ctx, cx - 4 + legStep, cy + 32, 5, 2, C.boneMid);
  px(ctx, cx + 1 - legStep, cy + 23, 3, 10, C.boneLight);
  px(ctx, cx + 1 - legStep, cy + 32, 5, 2, C.boneLight);

  // Tattered waist cloth
  px(ctx, cx - 5, cy + 20, 10, 5, C.cloth);
  px(ctx, cx - 4, cy + 20, 8, 2, C.clothLight);
  px(ctx, cx - 5, cy + 25, 2, 2, C.cloth);
  px(ctx, cx + 3, cy + 25, 2, 2, C.cloth);

  // Spine + Ribcage
  px(ctx, cx - 1, cy + 10, 3, 11, C.boneMid);
  for (let r = 0; r < 3; r++) {
    px(ctx, cx - 5, cy + 11 + r * 3, 10, 2, C.boneLight);
    px(ctx, cx - 4, cy + 12 + r * 3, 8, 1, C.boneDark);
  }
  // Rusty shoulder pauldron
  px(ctx, cx - 6, cy + 9, 4, 4, C.rustDark);
  px(ctx, cx - 5, cy + 9, 3, 2, C.rustLight);

  // Skull
  px(ctx, cx - 4, cy, 9, 8, C.boneLight);
  px(ctx, cx - 4, cy + 5, 9, 3, C.boneMid);
  px(ctx, cx - 3, cy + 8, 7, 2, C.boneMid); // jaw
  // Teeth
  px(ctx, cx - 2, cy + 8, 1, 1, C.socket);
  px(ctx, cx, cy + 8, 1, 1, C.socket);
  px(ctx, cx + 2, cy + 8, 1, 1, C.socket);
  // Eye sockets + menacing red glow
  px(ctx, cx - 2, cy + 3, 2, 3, C.socket);
  px(ctx, cx + 2, cy + 3, 2, 3, C.socket);
  px(ctx, cx - 1, cy + 4, 1, 1, C.eyeGlow);
  px(ctx, cx + 3, cy + 4, 1, 1, C.eyeGlow);

  // Rusty sword
  if (swordPose === 'windup') {
    pixelLine(ctx, cx - 1, cy + 8, cx - 12, cy - 6, C.bladeMid, 2);
    pixelLine(ctx, cx - 4, cy - 1, cx - 8, cy - 4, C.bladeRust, 2);
    px(ctx, cx - 3, cy + 7, 5, 2, C.rustLight);
  } else if (swordPose === 'slash') {
    px(ctx, cx + 5, cy + 14, 16, 3, C.bladeMid);
    px(ctx, cx + 8, cy + 15, 6, 2, C.bladeRust);
    px(ctx, cx + 19, cy + 14, 2, 2, '#d8dbe0');
    px(ctx, cx + 4, cy + 12, 2, 7, C.rustLight);
  } else {
    pixelLine(ctx, cx + 5, cy + 17, cx + 13, cy + 6, C.bladeMid, 2);
    pixelLine(ctx, cx + 8, cy + 12, cx + 11, cy + 9, C.bladeRust, 2);
    px(ctx, cx + 3, cy + 15, 4, 2, C.rustLight);
  }

  outlineRegion(ctx, ox, oy, 44, 48);
}

export function generateSkeletonWarriorSheet(): SheetSpec {
  const fw = 44;
  const fh = 48;
  const [canvas, ctx] = makeCanvas(fw * 12, fh);

  const steps = [-3, 0, 3, 0];
  steps.forEach((s, i) => drawSkeletonWarriorFrame(ctx, i * fw, 0, s, 'walk'));
  drawSkeletonWarriorFrame(ctx, 4 * fw, 0, -2, 'windup');
  drawSkeletonWarriorFrame(ctx, 5 * fw, 0, 3, 'slash');
  drawSkeletonWarriorFrame(ctx, 6 * fw, 0, 1, 'slash');
  drawSkeletonWarriorFrame(ctx, 7 * fw, 0, -2, 'hurt');
  for (let d = 0; d < 4; d++) {
    drawSkeletonWarriorFrame(ctx, (8 + d) * fw, 0, 0, 'hurt', d);
  }

  return { key: 'skeleton_warrior', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  SKELETON ARCHER (44x48 per frame, facing RIGHT)
 *   0-3: idle/aim (4)
 *   4-5: draw & shoot (2)
 *   6-9: death (4)
 * ============================================================ */
function drawSkeletonArcherFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  bob: number,
  drawState: 'idle' | 'draw' | 'release',
  deathPhase?: number
): void {
  const C = {
    boneLight: '#eae3d0',
    boneMid: '#c6bc9f',
    boneDark: '#877d64',
    cloakDark: '#23382c',
    cloakMid: '#345441',
    cloakLight: '#4c7559',
    woodDark: '#4f3018',
    woodLight: '#8c5a2b',
    string: '#d9d3c3',
    socket: '#17111a',
    eyeGlow: '#7dff8b',
  };

  if (deathPhase !== undefined) {
    const f = deathPhase * 6;
    px(ctx, ox + 14, oy + 24 + Math.min(14, f), 14, 10 - deathPhase, C.cloakDark);
    px(ctx, ox + 18 + deathPhase, oy + 19 + f, 8, 7, C.boneMid);
    px(ctx, ox + 20 + deathPhase, oy + 22 + f, 2, 2, C.socket);
    px(ctx, ox + 23 + deathPhase, oy + 22 + f, 2, 2, C.socket);
    px(ctx, ox + 12, oy + 40, 18, 2, C.woodLight);
    outlineRegion(ctx, ox, oy, 44, 48);
    return;
  }

  const cx = ox + 22;
  const cy = oy + 12 + bob;

  // Quiver on back
  px(ctx, cx - 8, cy + 8, 4, 12, C.woodDark);
  px(ctx, cx - 8, cy + 6, 2, 3, C.boneLight);
  px(ctx, cx - 6, cy + 5, 2, 3, C.boneLight);

  // Legs
  px(ctx, cx - 4, cy + 23, 3, 11, C.boneDark);
  px(ctx, cx + 1, cy + 23, 3, 11, C.boneLight);
  px(ctx, cx - 4, cy + 32, 4, 2, C.boneMid);
  px(ctx, cx + 1, cy + 32, 4, 2, C.boneLight);

  // Hooded ranger cloak body
  px(ctx, cx - 5, cy + 9, 10, 14, C.cloakDark);
  px(ctx, cx - 4, cy + 10, 8, 12, C.cloakMid);
  px(ctx, cx - 4, cy + 10, 6, 4, C.cloakLight);
  // Rib peek
  px(ctx, cx - 1, cy + 12, 5, 1, C.boneLight);
  px(ctx, cx - 1, cy + 14, 4, 1, C.boneLight);

  // Skull + Hood
  px(ctx, cx - 4, cy + 1, 9, 8, C.boneLight);
  px(ctx, cx - 5, cy - 2, 11, 5, C.cloakMid);
  px(ctx, cx - 6, cy, 4, 9, C.cloakDark);
  px(ctx, cx - 4, cy - 1, 8, 2, C.cloakLight);
  // Eye sockets with eerie green glint
  px(ctx, cx, cy + 4, 2, 2, C.socket);
  px(ctx, cx + 3, cy + 4, 2, 2, C.socket);
  px(ctx, cx + 1, cy + 4, 1, 1, C.eyeGlow);
  px(ctx, cx + 4, cy + 4, 1, 1, C.eyeGlow);

  // Recurve bow
  const bowX = cx + 8;
  pixelLine(ctx, bowX, cy + 4, bowX + 4, cy + 12, C.woodLight, 2);
  pixelLine(ctx, bowX + 4, cy + 12, bowX, cy + 20, C.woodLight, 2);
  px(ctx, bowX + 3, cy + 11, 2, 3, C.woodDark);

  const pull = drawState === 'draw' ? -5 : 0;
  pixelLine(ctx, bowX, cy + 4, bowX + pull, cy + 12, C.string, 1);
  pixelLine(ctx, bowX + pull, cy + 12, bowX, cy + 20, C.string, 1);

  if (drawState === 'draw') {
    // Ready arrow
    px(ctx, bowX - 5, cy + 12, 14, 1, C.woodLight);
    px(ctx, bowX + 9, cy + 11, 2, 3, '#e0e6f0');
    px(ctx, bowX - 6, cy + 11, 2, 3, C.eyeGlow);
  } else if (drawState === 'release') {
    px(ctx, bowX + 6, cy + 12, 7, 1, '#e8f5e9');
  }

  outlineRegion(ctx, ox, oy, 44, 48);
}

export function generateSkeletonArcherSheet(): SheetSpec {
  const fw = 44;
  const fh = 48;
  const [canvas, ctx] = makeCanvas(fw * 10, fh);

  [0, 1, 0, 1].forEach((b, i) => drawSkeletonArcherFrame(ctx, i * fw, 0, b, 'idle'));
  drawSkeletonArcherFrame(ctx, 4 * fw, 0, 0, 'draw');
  drawSkeletonArcherFrame(ctx, 5 * fw, 0, 0, 'release');
  for (let d = 0; d < 4; d++) {
    drawSkeletonArcherFrame(ctx, (6 + d) * fw, 0, 0, 'idle', d);
  }

  return { key: 'skeleton_archer', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  DARK WITCH (48x56 per frame, floating)
 *   0-3: float idle (4)
 *   4-5: cast spell (2)
 *   6-9: death (4)
 * ============================================================ */
function drawDarkWitchFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  floatY: number,
  cast: boolean,
  deathPhase?: number
): void {
  const C = {
    robeDark: '#231036',
    robeMid: '#431c66',
    robeLight: '#6b2fa3',
    trim: '#d6a64f',
    skin: '#d2c2e0',
    eyeGlow: '#ff66f7',
    hatDark: '#1b0b29',
    hatMid: '#371554',
    orb: '#e07aff',
    orbCore: '#ffffff',
    staff: '#4a3122',
  };

  if (deathPhase !== undefined) {
    // Disintegrates into purple mist
    const r = Math.max(2, 16 - deathPhase * 3);
    pixelEllipse(ctx, ox + 24, oy + 28, r, r * 1.2, C.robeMid);
    pixelEllipse(ctx, ox + 24, oy + 28, r * 0.6, r * 0.7, C.orb);
    for (let i = 0; i < 6; i++) {
      const ang = i * 1.05 + deathPhase * 0.5;
      px(
        ctx,
        ox + 24 + Math.cos(ang) * (10 + deathPhase * 5),
        oy + 28 + Math.sin(ang) * (10 + deathPhase * 4),
        3,
        3,
        C.orb
      );
    }
    return;
  }

  const cx = ox + 24;
  const cy = oy + 14 + floatY;

  // Purple aura glow behind
  ctx.fillStyle = 'rgba(155, 70, 230, 0.22)';
  pixelEllipse(ctx, cx, cy + 16, 17, 20, 'rgba(165, 80, 240, 0.22)');

  // Flowing ragged robe
  for (let row = 0; row < 24; row++) {
    const t = row / 23;
    const w = 8 + Math.round(t * 10);
    const wave = Math.round(Math.sin(t * 4 + floatY) * 2);
    px(ctx, cx - Math.floor(w / 2) + wave, cy + 12 + row, w, 1, t < 0.5 ? C.robeMid : C.robeDark);
    if (row % 2 === 0) {
      px(ctx, cx - Math.floor(w / 2) + wave + 1, cy + 12 + row, 2, 1, C.robeLight);
    }
  }
  // Golden sash trim
  px(ctx, cx - 2, cy + 14, 4, 18, C.trim);
  px(ctx, cx - 4, cy + 18, 8, 2, C.trim);

  // Face
  px(ctx, cx - 3, cy + 5, 7, 7, C.skin);
  px(ctx, cx, cy + 8, 2, 1, C.eyeGlow);
  px(ctx, cx + 3, cy + 8, 1, 1, C.eyeGlow);

  // Pointed Witch Hat
  px(ctx, cx - 10, cy + 4, 21, 3, C.hatDark);
  px(ctx, cx - 8, cy + 3, 17, 2, C.hatMid);
  px(ctx, cx - 6, cy + 1, 12, 3, C.orb); // band
  px(ctx, cx - 5, cy - 3, 10, 4, C.hatMid);
  px(ctx, cx - 4, cy - 7, 7, 4, C.hatDark);
  px(ctx, cx - 2, cy - 11, 5, 4, C.hatMid);
  px(ctx, cx, cy - 13, 3, 3, C.hatDark);

  // Staff + glowing crystal orb
  const staffX = cast ? cx + 11 : cx + 9;
  pixelLine(ctx, staffX, cy + 4, staffX - 2, cy + 32, C.staff, 2);
  const orbR = cast ? 5 : 3;
  pixelEllipse(ctx, staffX + 1, cy + 3, orbR + 2, orbR + 2, 'rgba(224, 122, 255, 0.35)');
  pixelEllipse(ctx, staffX + 1, cy + 3, orbR, orbR, C.orb);
  px(ctx, staffX, cy + 2, 2, 2, C.orbCore);

  outlineRegion(ctx, ox, oy, 48, 56);
}

export function generateDarkWitchSheet(): SheetSpec {
  const fw = 48;
  const fh = 56;
  const [canvas, ctx] = makeCanvas(fw * 10, fh);

  [0, -2, -1, 1].forEach((f, i) => drawDarkWitchFrame(ctx, i * fw, 0, f, false));
  drawDarkWitchFrame(ctx, 4 * fw, 0, -2, true);
  drawDarkWitchFrame(ctx, 5 * fw, 0, -1, true);
  for (let d = 0; d < 4; d++) {
    drawDarkWitchFrame(ctx, (6 + d) * fw, 0, 0, false, d);
  }

  return { key: 'dark_witch', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  BOSS WITCH — MALVÓRIA (72x84 per frame)
 *   0-3: hover idle (4)
 *   4-5: cast / summon (2)
 *   6:   hurt (1)
 * ============================================================ */
function drawBossWitchFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  floatY: number,
  state: 'idle' | 'cast' | 'hurt'
): void {
  const C = {
    cloakDark: '#1c0726',
    cloakMid: '#4c0f4d',
    cloakLight: '#871f6d',
    purple: '#6b22a8',
    purpleBright: '#cc66ff',
    gold: '#f5ca56',
    goldDark: '#9e6b1e',
    skin: '#d9c4e6',
    eye: state === 'hurt' ? '#ffffff' : '#ff3db8',
    staff: '#2b182e',
  };
  const cx = ox + 36;
  const cy = oy + 24 + floatY;

  // Grand arcane aura ring
  pixelEllipse(ctx, cx, cy + 20, 26, 30, 'rgba(180, 60, 255, 0.16)');
  if (state === 'cast') {
    pixelEllipse(ctx, cx, cy + 20, 31, 34, 'rgba(255, 65, 190, 0.2)');
  }

  // Royal cursed cape (billowing wide)
  for (let row = 0; row < 38; row++) {
    const t = row / 37;
    const w = 18 + Math.round(t * 28);
    const wave = Math.round(Math.sin(t * 5 + floatY) * 2);
    px(ctx, cx - Math.floor(w / 2) + wave, cy + 12 + row, w, 1, t > 0.65 ? C.cloakDark : C.cloakMid);
    if (row < 32 && row % 2 === 0) {
      px(ctx, cx - Math.floor(w / 2) + wave + 2, cy + 12 + row, 3, 1, C.cloakLight);
      px(ctx, cx + Math.floor(w / 2) + wave - 5, cy + 12 + row, 3, 1, C.purple);
    }
  }
  // Inner dress & golden royal trim
  px(ctx, cx - 7, cy + 14, 14, 34, C.purple);
  px(ctx, cx - 2, cy + 14, 4, 36, C.gold);
  px(ctx, cx - 8, cy + 24, 16, 3, C.gold);
  px(ctx, cx - 5, cy + 24, 10, 1, '#fff3b8');

  // High gothic collar
  px(ctx, cx - 12, cy + 8, 24, 7, C.cloakDark);
  px(ctx, cx - 10, cy + 9, 20, 4, C.goldDark);
  px(ctx, cx - 9, cy + 10, 18, 2, C.gold);

  // Face
  px(ctx, cx - 5, cy + 2, 11, 10, C.skin);
  px(ctx, cx - 3, cy + 6, 3, 2, C.eye);
  px(ctx, cx + 2, cy + 6, 3, 2, C.eye);
  px(ctx, cx - 2, cy + 6, 1, 1, '#ffffff');
  px(ctx, cx + 3, cy + 6, 1, 1, '#ffffff');

  // Horned Crown-Hat
  px(ctx, cx - 15, cy + 1, 31, 4, C.cloakDark);
  px(ctx, cx - 13, cy, 27, 2, C.gold);
  px(ctx, cx - 9, cy - 6, 18, 7, C.purple);
  px(ctx, cx - 6, cy - 12, 12, 7, C.cloakDark);
  px(ctx, cx - 3, cy - 19, 6, 8, C.purple);
  px(ctx, cx - 1, cy - 22, 3, 4, C.cloakDark);
  // Crown spikes
  px(ctx, cx - 10, cy - 5, 3, 6, C.gold);
  px(ctx, cx + 7, cy - 5, 3, 6, C.gold);
  px(ctx, cx - 2, cy - 9, 4, 4, C.purpleBright);

  // Staff with giant cursed crystal
  const sx = state === 'cast' ? cx + 19 : cx + 16;
  pixelLine(ctx, sx, cy - 2, sx - 2, cy + 44, C.staff, 3);
  pixelLine(ctx, sx, cy - 2, sx - 2, cy + 44, C.goldDark, 1);
  const orbR = state === 'cast' ? 7 : 5;
  pixelEllipse(ctx, sx + 1, cy - 4, orbR + 3, orbR + 3, 'rgba(218, 102, 255, 0.35)');
  pixelEllipse(ctx, sx + 1, cy - 4, orbR, orbR, C.purpleBright);
  px(ctx, sx - 1, cy - 6, 3, 3, '#ffffff');

  outlineRegion(ctx, ox, oy, 72, 84);
}

export function generateBossWitchSheet(): SheetSpec {
  const fw = 72;
  const fh = 84;
  const [canvas, ctx] = makeCanvas(fw * 7, fh);

  [0, -3, -1, 2].forEach((f, i) => drawBossWitchFrame(ctx, i * fw, 0, f, 'idle'));
  drawBossWitchFrame(ctx, 4 * fw, 0, -4, 'cast');
  drawBossWitchFrame(ctx, 5 * fw, 0, -2, 'cast');
  drawBossWitchFrame(ctx, 6 * fw, 0, 1, 'hurt');

  return { key: 'boss_witch', canvas, frameWidth: fw, frameHeight: fh };
}

/* ============================================================
 *  ITEMS, PROPS & INTERACTIVE OBJECTS
 * ============================================================ */
export function generateMiscSheets(): SheetSpec[] {
  const specs: SheetSpec[] = [];

  // Coin (20x20, 6 spin frames)
  {
    const fw = 20;
    const fh = 20;
    const [canvas, ctx] = makeCanvas(fw * 6, fh);
    const widths = [7, 6, 3, 2, 3, 6];
    widths.forEach((rw, i) => {
      const cx = i * fw + 10;
      const cy = 10;
      pixelEllipse(ctx, cx, cy, rw, 7, '#b57b1b');
      pixelEllipse(ctx, cx, cy, Math.max(1, rw - 1), 6, '#f7c948');
      if (rw >= 4) {
        px(ctx, cx - 1, cy - 3, 2, 6, '#fff3b0');
      }
      outlineRegion(ctx, i * fw, 0, fw, fh, '#261808');
    });
    specs.push({ key: 'coin', canvas, frameWidth: fw, frameHeight: fh });
  }

  // Health Potion (20x24, 2 shimmer frames)
  {
    const fw = 20;
    const fh = 24;
    const [canvas, ctx] = makeCanvas(fw * 2, fh);
    for (let i = 0; i < 2; i++) {
      const ox = i * fw;
      px(ctx, ox + 7, 3, 6, 3, '#a87c4f'); // cork
      px(ctx, ox + 6, 6, 8, 3, '#d0e8f5'); // neck
      pixelEllipse(ctx, ox + 10, 15, 7, 7, '#c7e3f2');
      pixelEllipse(ctx, ox + 10, 16, 5, 5, '#e0314b');
      px(ctx, ox + 7, 13, 3, 2, i === 0 ? '#ff99a8' : '#ffffff');
      px(ctx, ox + 12, 17, 2, 2, '#9e192d');
      outlineRegion(ctx, ox, 0, fw, fh);
    }
    specs.push({ key: 'potion', canvas, frameWidth: fw, frameHeight: fh });
  }

  // Torch (20x36, 4 flame frames)
  {
    const fw = 20;
    const fh = 36;
    const [canvas, ctx] = makeCanvas(fw * 4, fh);
    for (let i = 0; i < 4; i++) {
      const ox = i * fw;
      px(ctx, ox + 8, 18, 4, 15, '#5e3c23');
      px(ctx, ox + 9, 18, 2, 15, '#855838');
      px(ctx, ox + 6, 16, 8, 4, '#3d4552');
      px(ctx, ox + 7, 17, 6, 2, '#697485');
      // Flame
      const h = 8 + (i % 2) * 3;
      const sway = i === 1 ? 1 : i === 3 ? -1 : 0;
      pixelEllipse(ctx, ox + 10 + sway, 14 - h * 0.3, 5, h * 0.6, '#ff6d1f');
      pixelEllipse(ctx, ox + 10 + sway, 14 - h * 0.2, 3, h * 0.42, '#ffd447');
      px(ctx, ox + 9, 13, 2, 3, '#fff9d6');
    }
    specs.push({ key: 'torch', canvas, frameWidth: fw, frameHeight: fh });
  }

  // Checkpoint Brazier (32x48, 4 frames: 0=unlit, 1-3=lit green/gold flame)
  {
    const fw = 32;
    const fh = 48;
    const [canvas, ctx] = makeCanvas(fw * 4, fh);
    for (let i = 0; i < 4; i++) {
      const ox = i * fw;
      // Stone pedestal
      px(ctx, ox + 6, 40, 20, 6, '#4f5466');
      px(ctx, ox + 8, 30, 16, 10, '#686e82');
      px(ctx, ox + 9, 30, 14, 2, '#969eb5');
      // Iron bowl
      px(ctx, ox + 5, 24, 22, 6, '#353a47');
      px(ctx, ox + 7, 25, 18, 3, '#535b6e');
      // Runes
      px(ctx, ox + 14, 33, 4, 5, i === 0 ? '#303440' : '#4ad68c');
      if (i > 0) {
        const sway = i === 2 ? 1 : i === 3 ? -1 : 0;
        const fh2 = 12 + (i % 2) * 3;
        pixelEllipse(ctx, ox + 16 + sway, 20 - fh2 * 0.2, 7, fh2 * 0.65, '#27b870');
        pixelEllipse(ctx, ox + 16 + sway, 21 - fh2 * 0.15, 4, fh2 * 0.45, '#a8ffd0');
        px(ctx, ox + 15, 18, 2, 4, '#ffffff');
      }
      outlineRegion(ctx, ox, 0, fw, fh);
    }
    specs.push({ key: 'checkpoint', canvas, frameWidth: fw, frameHeight: fh });
  }

  // Exit Portal (48x64, 4 frames)
  {
    const fw = 48;
    const fh = 64;
    const [canvas, ctx] = makeCanvas(fw * 4, fh);
    for (let i = 0; i < 4; i++) {
      const ox = i * fw;
      const cx = ox + 24;
      const cy = 34;
      // Stone arch frame
      pixelEllipse(ctx, cx, cy, 20, 26, '#50566b');
      pixelEllipse(ctx, cx, cy + 2, 15, 21, '#1a1130');
      // Swirling portal energy
      const pulse = 12 + (i % 2) * 2;
      pixelEllipse(ctx, cx, cy + 2, pulse, 18, '#6a2fb8');
      pixelEllipse(ctx, cx, cy + 2, pulse - 4, 14, '#4fd1ff');
      pixelEllipse(ctx, cx, cy + 2, pulse - 7, 9, '#e6faff');
      px(ctx, cx - 2 + (i % 3), cy - 6 + i, 2, 2, '#ffffff');
      px(ctx, cx + 4 - i, cy + 8, 2, 2, '#fff5a3');
      // Pedestal
      px(ctx, ox + 4, 54, 40, 8, '#3f4454');
      px(ctx, ox + 6, 54, 36, 2, '#7d859e');
      outlineRegion(ctx, ox, 0, fw, fh);
    }
    specs.push({ key: 'portal', canvas, frameWidth: fw, frameHeight: fh });
  }

  // Crate (32x32)
  {
    const [canvas, ctx] = makeCanvas(32, 32);
    px(ctx, 2, 2, 28, 28, '#6e4323');
    px(ctx, 4, 4, 24, 24, '#996236');
    for (let y = 7; y < 27; y += 6) {
      px(ctx, 4, y, 24, 1, '#543219');
    }
    // Cross braces
    pixelLine(ctx, 5, 5, 26, 26, '#6e4323', 3);
    pixelLine(ctx, 26, 5, 5, 26, '#7d4d28', 2);
    // Border frame
    px(ctx, 2, 2, 28, 3, '#b57745');
    px(ctx, 2, 27, 28, 3, '#543219');
    px(ctx, 2, 2, 3, 28, '#a66c3d');
    px(ctx, 27, 2, 3, 28, '#543219');
    // Nails
    px(ctx, 5, 5, 2, 2, '#c8d0db');
    px(ctx, 25, 5, 2, 2, '#c8d0db');
    px(ctx, 5, 25, 2, 2, '#c8d0db');
    px(ctx, 25, 25, 2, 2, '#c8d0db');
    outlineRegion(ctx, 0, 0, 32, 32);
    specs.push({ key: 'crate', canvas, frameWidth: 32, frameHeight: 32 });
  }

  // Barrel (28x32)
  {
    const [canvas, ctx] = makeCanvas(28, 32);
    pixelEllipse(ctx, 14, 16, 11, 13, '#7d4925');
    pixelEllipse(ctx, 13, 16, 8, 11, '#a36436');
    px(ctx, 4, 9, 20, 3, '#4c5466');
    px(ctx, 4, 21, 20, 3, '#4c5466');
    px(ctx, 6, 9, 16, 1, '#8b96ad');
    px(ctx, 6, 21, 16, 1, '#8b96ad');
    outlineRegion(ctx, 0, 0, 28, 32);
    specs.push({ key: 'barrel', canvas, frameWidth: 28, frameHeight: 32 });
  }

  // Spikes (32x20)
  {
    const [canvas, ctx] = makeCanvas(32, 20);
    for (let i = 0; i < 3; i++) {
      const bx = i * 10 + 1;
      for (let row = 0; row < 16; row++) {
        const w = Math.max(1, Math.round((row / 15) * 9));
        px(ctx, bx + 5 - Math.floor(w / 2), 4 + row, w, 1, '#7c879e');
        if (w >= 3) {
          px(ctx, bx + 5 - Math.floor(w / 2) + 1, 4 + row, 1, 1, '#e1eaf5');
        }
      }
    }
    outlineRegion(ctx, 0, 0, 32, 20, '#14121d');
    specs.push({ key: 'spikes', canvas, frameWidth: 32, frameHeight: 20 });
  }

  // Arrow projectile (24x8)
  {
    const [canvas, ctx] = makeCanvas(24, 8);
    px(ctx, 2, 3, 16, 2, '#b07b48');
    px(ctx, 17, 1, 6, 6, '#dce6f2');
    px(ctx, 21, 3, 2, 2, '#ffffff');
    px(ctx, 1, 1, 4, 2, '#7eff9e');
    px(ctx, 1, 5, 4, 2, '#7eff9e');
    outlineRegion(ctx, 0, 0, 24, 8);
    specs.push({ key: 'arrow', canvas, frameWidth: 24, frameHeight: 8 });
  }

  // Purple Magic Orb (20x20)
  {
    const [canvas, ctx] = makeCanvas(20, 20);
    pixelEllipse(ctx, 10, 10, 9, 9, 'rgba(180, 65, 255, 0.32)');
    pixelEllipse(ctx, 10, 10, 6, 6, '#b048f5');
    pixelEllipse(ctx, 10, 10, 3, 3, '#f7d4ff');
    px(ctx, 9, 9, 2, 2, '#ffffff');
    specs.push({ key: 'magic_orb', canvas, frameWidth: 20, frameHeight: 20 });
  }

  // Boss Crimson-Violet Flame Orb (26x26)
  {
    const [canvas, ctx] = makeCanvas(26, 26);
    pixelEllipse(ctx, 13, 13, 12, 12, 'rgba(255, 50, 160, 0.3)');
    pixelEllipse(ctx, 13, 13, 8, 8, '#d9269d');
    pixelEllipse(ctx, 13, 13, 5, 5, '#ff80d5');
    pixelEllipse(ctx, 13, 13, 2, 2, '#ffffff');
    specs.push({ key: 'boss_orb', canvas, frameWidth: 26, frameHeight: 26 });
  }

  // Magic Trap Beam rune (24x24)
  {
    const [canvas, ctx] = makeCanvas(24, 24);
    px(ctx, 3, 18, 18, 5, '#3b2454');
    px(ctx, 5, 19, 14, 2, '#b85eff');
    px(ctx, 9, 16, 6, 3, '#e2a8ff');
    outlineRegion(ctx, 0, 0, 24, 24);
    specs.push({ key: 'magic_trap', canvas, frameWidth: 24, frameHeight: 24 });
  }

  // Heart icon (18x16)
  {
    const [canvas, ctx] = makeCanvas(18, 16);
    pixelEllipse(ctx, 5, 5, 4, 4, '#e63946');
    pixelEllipse(ctx, 12, 5, 4, 4, '#e63946');
    for (let i = 0; i < 8; i++) {
      px(ctx, 2 + i, 6 + i, 14 - i * 2, 2, '#e63946');
    }
    px(ctx, 4, 3, 2, 2, '#ffb3ba');
    outlineRegion(ctx, 0, 0, 18, 16);
    specs.push({ key: 'heart', canvas, frameWidth: 18, frameHeight: 16 });
  }

  // White particle square (6x6)
  {
    const [canvas, ctx] = makeCanvas(6, 6);
    px(ctx, 1, 1, 4, 4, '#ffffff');
    specs.push({ key: 'particle', canvas, frameWidth: 6, frameHeight: 6 });
  }

  return specs;
}
