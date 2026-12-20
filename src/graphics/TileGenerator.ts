import { GAME_HEIGHT, GAME_WIDTH, TILE_SIZE } from '../config/constants';
import { hash2d, makeCanvas, outlineRegion, pixelEllipse, pixelLine, px } from './PixelArt';

export interface ImageSpec {
  key: string;
  canvas: HTMLCanvasElement;
}

function drawBrickTile(
  ctx: CanvasRenderingContext2D,
  base: string,
  light: string,
  dark: string,
  mortar: string,
  seed: number,
  topTrim?: string
): void {
  px(ctx, 0, 0, TILE_SIZE, TILE_SIZE, mortar);
  const rows = 2;
  const rh = TILE_SIZE / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 8;
    for (let x = -8; x < TILE_SIZE; x += 16) {
      const bx = x + offset;
      const bw = 15;
      const by = r * rh + 1;
      const bh = rh - 2;
      px(ctx, Math.max(0, bx), by, Math.min(TILE_SIZE - Math.max(0, bx), bx < 0 ? bw + bx : bw), bh, base);
      // Top bevel highlight
      px(ctx, Math.max(0, bx + 1), by, Math.min(TILE_SIZE - Math.max(0, bx + 1), bw - 2), 2, light);
      // Bottom shadow
      px(ctx, Math.max(0, bx), by + bh - 2, Math.min(TILE_SIZE - Math.max(0, bx), bx < 0 ? bw + bx : bw), 2, dark);
      // Speckle noise
      for (let i = 0; i < 6; i++) {
        const sx = bx + Math.floor(hash2d(i, r, seed) * (bw - 2)) + 1;
        const sy = by + 2 + Math.floor(hash2d(r, i, seed + 9) * (bh - 4));
        if (sx >= 0 && sx < TILE_SIZE) {
          px(ctx, sx, sy, 2, 1, hash2d(sx, sy, seed + 21) > 0.5 ? light : dark);
        }
      }
    }
  }
  if (topTrim) {
    px(ctx, 0, 0, TILE_SIZE, 4, topTrim);
    px(ctx, 0, 4, TILE_SIZE, 2, dark);
  }
}

export function generateTiles(): ImageSpec[] {
  const specs: ImageSpec[] = [];

  // Forest grass top
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    // Rich soil base
    px(ctx, 0, 0, 32, 32, '#4a3020');
    for (let y = 8; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        const h = hash2d(x, y, 11);
        if (h > 0.78) px(ctx, x, y, 2, 2, '#69452e');
        else if (h < 0.2) px(ctx, x, y, 2, 2, '#331f14');
      }
    }
    // Pebbles
    px(ctx, 6, 18, 4, 3, '#6b655c');
    px(ctx, 7, 18, 2, 1, '#8c867a');
    px(ctx, 21, 23, 5, 3, '#59544d');
    // Grass overhang cap
    px(ctx, 0, 0, 32, 7, '#2f7a38');
    px(ctx, 0, 0, 32, 3, '#50b84b');
    px(ctx, 0, 0, 32, 1, '#8be067');
    for (let x = 0; x < 32; x += 2) {
      const drip = 6 + Math.floor(hash2d(x, 0, 77) * 5);
      px(ctx, x, 5, 2, drip - 4, '#245e2b');
      if (hash2d(x, 1, 77) > 0.6) px(ctx, x, 3, 2, 2, '#3e9944');
      if (hash2d(x, 2, 88) > 0.85) px(ctx, x, 2, 1, 1, '#ffe066'); // tiny wildflower
    }
    specs.push({ key: 'tile_forest_top', canvas });
  }

  // Forest deep dirt
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    px(ctx, 0, 0, 32, 32, '#422a1b');
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        const h = hash2d(x, y, 42);
        if (h > 0.78) px(ctx, x, y, 2, 2, '#5c3b27');
        else if (h < 0.22) px(ctx, x, y, 2, 2, '#2d1c12');
      }
    }
    px(ctx, 4, 8, 5, 4, '#59534c');
    px(ctx, 19, 19, 6, 4, '#4d4842');
    specs.push({ key: 'tile_forest_fill', canvas });
  }

  // Mossy stone ruin tile
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    drawBrickTile(ctx, '#68736d', '#8e9e94', '#434d48', '#252b29', 99);
    // Moss tufts
    px(ctx, 2, 0, 12, 3, '#3d8f44');
    px(ctx, 4, 0, 8, 2, '#6bd463');
    px(ctx, 18, 0, 9, 2, '#3d8f44');
    px(ctx, 10, 14, 5, 3, '#2f7336');
    specs.push({ key: 'tile_forest_stone', canvas });
  }

  // Graveyard ash-grass top
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    px(ctx, 0, 0, 32, 32, '#2a2636');
    for (let y = 8; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        const h = hash2d(x, y, 203);
        if (h > 0.78) px(ctx, x, y, 2, 2, '#3d384f');
        else if (h < 0.22) px(ctx, x, y, 2, 2, '#1b1824');
      }
    }
    px(ctx, 8, 17, 4, 3, '#52576b');
    px(ctx, 20, 24, 5, 3, '#444859');
    // Pale eerie blue-green moss/grass cap
    px(ctx, 0, 0, 32, 6, '#2f4f4c');
    px(ctx, 0, 0, 32, 3, '#4d7d73');
    px(ctx, 0, 0, 32, 1, '#79b5a4');
    for (let x = 0; x < 32; x += 2) {
      const drip = 5 + Math.floor(hash2d(x, 0, 305) * 6);
      px(ctx, x, 5, 2, drip - 3, '#233b39');
    }
    specs.push({ key: 'tile_graveyard_top', canvas });
  }

  // Graveyard deep soil
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    px(ctx, 0, 0, 32, 32, '#221f2b');
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        const h = hash2d(x, y, 311);
        if (h > 0.8) px(ctx, x, y, 2, 2, '#343042');
        else if (h < 0.22) px(ctx, x, y, 2, 2, '#15121c');
      }
    }
    // Tiny buried bone detail
    if (true) {
      px(ctx, 10, 14, 7, 2, '#7d7567');
      px(ctx, 9, 13, 2, 4, '#9e9585');
    }
    specs.push({ key: 'tile_graveyard_fill', canvas });
  }

  // Graveyard crypt stone
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    drawBrickTile(ctx, '#4f5266', '#72768f', '#343645', '#1b1c26', 404, '#6b9e93');
    specs.push({ key: 'tile_graveyard_stone', canvas });
  }

  // Castle gothic brick
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    drawBrickTile(ctx, '#403952', '#5f5578', '#292436', '#16131f', 505);
    specs.push({ key: 'tile_castle_top', canvas });
  }

  // Castle deep brick
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    drawBrickTile(ctx, '#2f293d', '#473e5c', '#1e1929', '#120f1a', 515);
    specs.push({ key: 'tile_castle_fill', canvas });
  }

  // Castle boss floor (crimson royal carpet trim over stone!)
  {
    const [canvas, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
    drawBrickTile(ctx, '#423954', '#63567d', '#2b2538', '#15121f', 606);
    px(ctx, 0, 0, 32, 5, '#9e1f34');
    px(ctx, 0, 0, 32, 2, '#e03e56');
    px(ctx, 0, 5, 32, 2, '#e8be54'); // gold carpet trim
    specs.push({ key: 'tile_boss_floor', canvas });
  }

  // Wooden bridge platform (32x16)
  {
    const [canvas, ctx] = makeCanvas(32, 16);
    px(ctx, 0, 2, 32, 9, '#7a4a24');
    px(ctx, 0, 2, 32, 3, '#a86b3a');
    px(ctx, 0, 9, 32, 2, '#4d2d14');
    // Plank vertical splits
    px(ctx, 10, 2, 1, 9, '#3d220e');
    px(ctx, 21, 2, 1, 9, '#3d220e');
    // Rope underside
    px(ctx, 0, 11, 32, 2, '#3d2e22');
    px(ctx, 4, 4, 2, 2, '#c8d0db');
    px(ctx, 15, 4, 2, 2, '#c8d0db');
    px(ctx, 26, 4, 2, 2, '#c8d0db');
    outlineRegion(ctx, 0, 0, 32, 16);
    specs.push({ key: 'plat_bridge', canvas });
  }

  // Moving stone platform (32x18)
  {
    const [canvas, ctx] = makeCanvas(32, 18);
    px(ctx, 0, 2, 32, 13, '#525b73');
    px(ctx, 0, 2, 32, 3, '#97a6cc');
    px(ctx, 0, 12, 32, 3, '#313747');
    px(ctx, 12, 7, 8, 3, '#4ad68c'); // glowing rune core
    px(ctx, 14, 8, 4, 1, '#c7ffe0');
    outlineRegion(ctx, 0, 0, 32, 18);
    specs.push({ key: 'plat_moving', canvas });
  }

  // Falling cracked platform (32x18)
  {
    const [canvas, ctx] = makeCanvas(32, 18);
    px(ctx, 0, 2, 32, 13, '#6b5e54');
    px(ctx, 0, 2, 32, 3, '#9c8b7d');
    px(ctx, 0, 12, 32, 3, '#3d342d');
    // Distinct warning cracks
    pixelLine(ctx, 8, 2, 12, 10, '#1f1814', 1);
    pixelLine(ctx, 12, 10, 9, 14, '#1f1814', 1);
    pixelLine(ctx, 22, 2, 19, 12, '#1f1814', 1);
    px(ctx, 2, 3, 28, 1, '#f0b865'); // subtle amber edge hint
    outlineRegion(ctx, 0, 0, 32, 18);
    specs.push({ key: 'plat_falling', canvas });
  }

  // Castle stone platform (32x18)
  {
    const [canvas, ctx] = makeCanvas(32, 18);
    px(ctx, 0, 2, 32, 13, '#4b3f63');
    px(ctx, 0, 2, 32, 3, '#8371a6');
    px(ctx, 0, 12, 32, 3, '#282038');
    px(ctx, 10, 7, 12, 2, '#c77dff');
    outlineRegion(ctx, 0, 0, 32, 18);
    specs.push({ key: 'plat_castle', canvas });
  }

  return specs;
}

export function generateProps(): ImageSpec[] {
  const specs: ImageSpec[] = [];

  // Lush medieval oak tree (96x128)
  {
    const [canvas, ctx] = makeCanvas(96, 128);
    // Trunk
    px(ctx, 39, 64, 18, 62, '#4a2e1d');
    px(ctx, 42, 64, 8, 62, '#69422a');
    px(ctx, 34, 114, 28, 12, '#3d2417');
    // Roots
    pixelLine(ctx, 39, 114, 26, 125, '#4a2e1d', 4);
    pixelLine(ctx, 56, 114, 68, 125, '#4a2e1d', 4);
    // Layered canopy
    pixelEllipse(ctx, 48, 44, 38, 30, '#184226');
    pixelEllipse(ctx, 32, 50, 24, 20, '#1e522f');
    pixelEllipse(ctx, 64, 50, 24, 20, '#1e522f');
    pixelEllipse(ctx, 48, 34, 28, 22, '#2d753b');
    pixelEllipse(ctx, 36, 36, 18, 14, '#3e9448');
    pixelEllipse(ctx, 58, 32, 16, 12, '#4cad50');
    pixelEllipse(ctx, 46, 22, 14, 9, '#6bc95d');
    specs.push({ key: 'prop_tree', canvas });
  }

  // Dead gnarled graveyard tree (84x120)
  {
    const [canvas, ctx] = makeCanvas(84, 120);
    px(ctx, 35, 58, 14, 60, '#2e2736');
    px(ctx, 38, 58, 6, 60, '#42394d');
    pixelLine(ctx, 40, 66, 14, 32, '#2e2736', 6);
    pixelLine(ctx, 14, 32, 6, 16, '#3b3345', 3);
    pixelLine(ctx, 22, 42, 18, 20, '#3b3345', 2);
    pixelLine(ctx, 44, 60, 68, 28, '#2e2736', 6);
    pixelLine(ctx, 68, 28, 76, 14, '#3b3345', 3);
    pixelLine(ctx, 58, 40, 62, 18, '#3b3345', 2);
    pixelLine(ctx, 42, 58, 42, 24, '#383042', 4);
    pixelLine(ctx, 42, 24, 52, 10, '#453b52', 2);
    specs.push({ key: 'prop_dead_tree', canvas });
  }

  // Tombstone (32x40)
  {
    const [canvas, ctx] = makeCanvas(32, 40);
    px(ctx, 5, 32, 22, 7, '#414557');
    px(ctx, 7, 14, 18, 19, '#5e6378');
    pixelEllipse(ctx, 16, 14, 9, 8, '#5e6378');
    px(ctx, 9, 12, 14, 19, '#737991');
    // Cross engraving
    px(ctx, 15, 11, 2, 11, '#363947');
    px(ctx, 11, 14, 10, 2, '#363947');
    outlineRegion(ctx, 0, 0, 32, 40);
    specs.push({ key: 'prop_tombstone', canvas });
  }

  // Ruin Pillar (36x80)
  {
    const [canvas, ctx] = makeCanvas(36, 80);
    px(ctx, 4, 70, 28, 8, '#4e565e');
    px(ctx, 8, 12, 20, 58, '#6e7880');
    px(ctx, 11, 12, 5, 58, '#8d99a1');
    px(ctx, 20, 12, 3, 58, '#4f575e');
    // Broken top
    px(ctx, 6, 8, 14, 6, '#7e8991');
    px(ctx, 18, 10, 12, 4, '#5e676e');
    // Vine/moss
    px(ctx, 8, 14, 6, 18, '#367d3d');
    px(ctx, 10, 30, 4, 12, '#4ba851');
    outlineRegion(ctx, 0, 0, 36, 80);
    specs.push({ key: 'prop_ruin_pillar', canvas });
  }

  // Forest Bush (44x26)
  {
    const [canvas, ctx] = makeCanvas(44, 26);
    pixelEllipse(ctx, 22, 16, 18, 10, '#1d522c');
    pixelEllipse(ctx, 14, 15, 11, 8, '#2b7339');
    pixelEllipse(ctx, 30, 16, 10, 7, '#2b7339');
    pixelEllipse(ctx, 22, 12, 10, 6, '#48a64d');
    px(ctx, 14, 14, 2, 2, '#f05454');
    px(ctx, 28, 13, 2, 2, '#f05454');
    px(ctx, 21, 16, 2, 2, '#f5d752');
    specs.push({ key: 'prop_bush', canvas });
  }

  // Glowing Mushroom cluster (24x22)
  {
    const [canvas, ctx] = makeCanvas(24, 22);
    px(ctx, 9, 13, 4, 8, '#dfd7c5');
    pixelEllipse(ctx, 11, 12, 7, 4, '#d93d4c');
    px(ctx, 8, 10, 2, 2, '#fff5db');
    px(ctx, 13, 11, 2, 2, '#fff5db');
    px(ctx, 17, 16, 3, 5, '#cfc5b0');
    pixelEllipse(ctx, 18, 15, 4, 3, '#c43142');
    outlineRegion(ctx, 0, 0, 24, 22);
    specs.push({ key: 'prop_mushroom', canvas });
  }

  // Gothic Iron Fence (64x36)
  {
    const [canvas, ctx] = makeCanvas(64, 36);
    px(ctx, 0, 14, 64, 3, '#2d2b38');
    px(ctx, 0, 28, 64, 3, '#2d2b38');
    for (let x = 4; x < 64; x += 10) {
      px(ctx, x, 6, 3, 29, '#3e3b4d');
      px(ctx, x, 4, 3, 3, '#635f78');
      px(ctx, x + 1, 2, 1, 2, '#8b86a3');
    }
    specs.push({ key: 'prop_fence', canvas });
  }

  // Castle Royal Banner (28x64)
  {
    const [canvas, ctx] = makeCanvas(28, 64);
    px(ctx, 2, 4, 24, 4, '#b58b35');
    px(ctx, 4, 8, 20, 44, '#8a1c30');
    px(ctx, 7, 8, 14, 42, '#b02741');
    // Golden heraldic emblem
    px(ctx, 12, 18, 4, 16, '#f2ca52');
    px(ctx, 9, 23, 10, 4, '#f2ca52');
    // Swallowtail bottom
    px(ctx, 4, 52, 8, 6, '#8a1c30');
    px(ctx, 16, 52, 8, 6, '#8a1c30');
    outlineRegion(ctx, 0, 0, 28, 64);
    specs.push({ key: 'prop_banner', canvas });
  }

  // Castle Stained Glass Window (48x84)
  {
    const [canvas, ctx] = makeCanvas(48, 84);
    pixelEllipse(ctx, 24, 28, 20, 24, '#241f33');
    px(ctx, 4, 28, 40, 52, '#241f33');
    // Inner glowing moonlit glass
    pixelEllipse(ctx, 24, 28, 15, 19, '#3d2c6e');
    px(ctx, 9, 28, 30, 48, '#2d2454');
    // Glowing diamond panes
    pixelEllipse(ctx, 24, 26, 8, 10, '#7e5bef');
    px(ctx, 18, 42, 12, 18, '#5339a3');
    // Lead mullions
    px(ctx, 23, 8, 2, 70, '#181424');
    px(ctx, 9, 32, 30, 2, '#181424');
    px(ctx, 9, 54, 30, 2, '#181424');
    specs.push({ key: 'prop_window', canvas });
  }

  // Hanging Chains (16x96)
  {
    const [canvas, ctx] = makeCanvas(16, 96);
    for (let y = 0; y < 96; y += 8) {
      px(ctx, 5, y, 6, 7, '#4c4e5c');
      px(ctx, 6, y + 1, 4, 5, '#171421');
      px(ctx, 5, y, 6, 1, '#797d91');
    }
    specs.push({ key: 'prop_chains', canvas });
  }

  return specs;
}

export function generateParallaxBackgrounds(): ImageSpec[] {
  const specs: ImageSpec[] = [];
  const W = GAME_WIDTH;
  const H = GAME_HEIGHT;

  // === FOREST ===
  {
    const [canvas, ctx] = makeCanvas(W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#101d36');
    g.addColorStop(0.45, '#1f3f5c');
    g.addColorStop(0.8, '#2b615e');
    g.addColorStop(1, '#1a3b34');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Stars
    for (let i = 0; i < 65; i++) {
      const sx = Math.floor(hash2d(i, 1, 12) * W);
      const sy = Math.floor(hash2d(i, 2, 12) * (H * 0.45));
      px(ctx, sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1, i % 3 === 0 ? '#fff6cf' : '#c8e4ff');
    }
    // Harvest moon
    pixelEllipse(ctx, 720, 108, 48, 48, 'rgba(255, 240, 180, 0.14)');
    pixelEllipse(ctx, 720, 108, 34, 34, '#f5e6b3');
    pixelEllipse(ctx, 712, 102, 8, 8, '#e3d096');
    pixelEllipse(ctx, 732, 118, 6, 6, '#e3d096');
    specs.push({ key: 'bg_forest_sky', canvas });
  }
  {
    // Distant mountains + cursed castle silhouette on horizon
    const [canvas, ctx] = makeCanvas(W, H);
    ctx.fillStyle = '#183340';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const mh = 250 + Math.sin(x * 0.009) * 58 + Math.cos(x * 0.024) * 28;
      ctx.lineTo(x, mh);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    // Distant castle silhouette
    const cx = 610;
    const cy = 195;
    px(ctx, cx, cy + 30, 120, 120, '#122633');
    px(ctx, cx + 10, cy - 10, 22, 60, '#122633');
    px(ctx, cx + 45, cy - 34, 28, 80, '#122633');
    px(ctx, cx + 88, cy - 4, 22, 54, '#122633');
    // Tiny lit spire windows
    px(ctx, cx + 56, cy - 14, 4, 8, '#f0a6ff');
    px(ctx, cx + 18, cy + 8, 4, 6, '#ffd27a');
    px(ctx, cx + 96, cy + 16, 4, 6, '#ffd27a');
    specs.push({ key: 'bg_forest_far', canvas });
  }
  {
    // Midground pine forest silhouettes
    const [canvas, ctx] = makeCanvas(W, H);
    px(ctx, 0, 390, W, 150, '#132b24');
    for (let x = -10; x < W + 20; x += 38) {
      const h = 110 + Math.floor(hash2d(x, 0, 77) * 95);
      const top = 400 - h;
      px(ctx, x + 14, top + h * 0.35, 10, h * 0.75, '#10211c');
      for (let tier = 0; tier < 4; tier++) {
        const ty = top + tier * (h * 0.18);
        const tw = 16 + tier * 12;
        pixelEllipse(ctx, x + 19, ty + 14, tw, 18, tier % 2 === 0 ? '#183b2e' : '#133025');
      }
    }
    specs.push({ key: 'bg_forest_mid', canvas });
  }

  // === GRAVEYARD ===
  {
    const [canvas, ctx] = makeCanvas(W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d091a');
    g.addColorStop(0.5, '#1e1633');
    g.addColorStop(0.85, '#25333d');
    g.addColorStop(1, '#131f26');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) {
      px(ctx, hash2d(i, 3, 99) * W, hash2d(i, 4, 99) * 260, 1, 1, i % 4 === 0 ? '#a8f0dc' : '#dcd6ff');
    }
    // Giant eerie blue-jade full moon
    pixelEllipse(ctx, 250, 118, 66, 66, 'rgba(130, 230, 210, 0.11)');
    pixelEllipse(ctx, 250, 118, 44, 44, '#c7f0e6');
    pixelEllipse(ctx, 238, 108, 10, 10, '#9bd4c7');
    pixelEllipse(ctx, 266, 130, 8, 8, '#9bd4c7');
    specs.push({ key: 'bg_graveyard_sky', canvas });
  }
  {
    const [canvas, ctx] = makeCanvas(W, H);
    ctx.fillStyle = '#171526';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      ctx.lineTo(x, 285 + Math.sin(x * 0.011) * 42 + Math.cos(x * 0.03) * 18);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    // Distant church/crypt silhouette
    px(ctx, 510, 210, 76, 120, '#12101f');
    px(ctx, 535, 160, 26, 60, '#12101f');
    px(ctx, 545, 140, 6, 24, '#12101f');
    px(ctx, 540, 148, 16, 5, '#12101f');
    specs.push({ key: 'bg_graveyard_far', canvas });
  }
  {
    const [canvas, ctx] = makeCanvas(W, H);
    px(ctx, 0, 405, W, 140, '#121521');
    for (let x = 20; x < W; x += 68) {
      // Distant tombstones & dead trees
      const th = 32 + Math.floor(hash2d(x, 1, 222) * 32);
      px(ctx, x, 405 - th, 20, th, '#1b1d2e');
      pixelEllipse(ctx, x + 10, 405 - th, 10, 8, '#1b1d2e');
      if (x % 136 === 20) {
        px(ctx, x + 38, 300, 9, 110, '#161421');
        pixelLine(ctx, x + 42, 330, x + 22, 290, '#161421', 4);
        pixelLine(ctx, x + 42, 318, x + 64, 280, '#161421', 4);
      }
    }
    // Misty teal glow band
    const fog = ctx.createLinearGradient(0, 350, 0, 460);
    fog.addColorStop(0, 'rgba(80, 190, 165, 0)');
    fog.addColorStop(0.6, 'rgba(80, 190, 165, 0.14)');
    fog.addColorStop(1, 'rgba(30, 60, 65, 0.25)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 350, W, 110);
    specs.push({ key: 'bg_graveyard_mid', canvas });
  }

  // === CASTLE ===
  {
    const [canvas, ctx] = makeCanvas(W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#14091f');
    g.addColorStop(0.5, '#2b123b');
    g.addColorStop(0.9, '#3d153d');
    g.addColorStop(1, '#1a0b21');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Blood-violet moon behind stained clouds
    pixelEllipse(ctx, 640, 120, 62, 62, 'rgba(220, 60, 140, 0.14)');
    pixelEllipse(ctx, 640, 120, 38, 38, '#f078b4');
    pixelEllipse(ctx, 632, 112, 8, 8, '#cf5994');
    // Subtle clouds
    pixelEllipse(ctx, 180, 130, 110, 22, 'rgba(65, 22, 82, 0.5)');
    pixelEllipse(ctx, 560, 150, 130, 24, 'rgba(50, 16, 66, 0.55)');
    specs.push({ key: 'bg_castle_sky', canvas });
  }
  {
    const [canvas, ctx] = makeCanvas(W, H);
    // Gothic interior colonnade & vaulted arches
    px(ctx, 0, 0, W, 54, '#1a1129');
    for (let x = 0; x < W; x += 120) {
      px(ctx, x, 54, 24, H, '#1e142e');
      px(ctx, x + 4, 54, 6, H, '#32224d');
      // Arch rib
      pixelEllipse(ctx, x + 72, 130, 48, 70, 'rgba(18, 11, 28, 0.6)');
      pixelEllipse(ctx, x + 72, 142, 36, 56, 'rgba(55, 24, 74, 0.28)');
    }
    specs.push({ key: 'bg_castle_far', canvas });
  }
  {
    const [canvas, ctx] = makeCanvas(W, H);
    // Lower gothic balcony & flickering violet braziers
    px(ctx, 0, 420, W, 120, '#160f24');
    for (let x = 40; x < W; x += 160) {
      px(ctx, x, 360, 14, 70, '#291d3d');
      px(ctx, x - 4, 355, 22, 8, '#3d2c59');
      pixelEllipse(ctx, x + 7, 348, 12, 14, 'rgba(185, 70, 255, 0.28)');
      pixelEllipse(ctx, x + 7, 349, 6, 8, '#d978ff');
    }
    specs.push({ key: 'bg_castle_mid', canvas });
  }

  return specs;
}
