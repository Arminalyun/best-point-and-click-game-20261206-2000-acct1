// render.js — paints THE CLOCKMAKER'S LAST KEY on a 1280x720 canvas.
// Warm dusk palette, painted shapes only: no images, no network, no fonts
// fetched from anywhere. Elias reads by silhouette: hunched, white hair,
// rust vest, light apron, round glasses.

import { W, H, SCENE_H, PALETTE, LAYOUT, HOTSPOTS, WALL_CLOCKS, ITEMS, eliasGeometry } from './config.js';
import { makeRng } from './random.js';

const rng = makeRng(20261206);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// --- Wall clocks ------------------------------------------------------------

function drawWallClock(ctx, c, now) {
  const flick = 0.9 + 0.1 * Math.sin(now / 700 + c.x);
  ctx.save();
  ctx.globalAlpha = flick;
  ctx.fillStyle = '#241A12';
  ellipse(ctx, c.x, c.y, c.r + 5, c.r + 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ellipse(ctx, c.x, c.y, c.r, c.r);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r - 2, 0, Math.PI * 2);
  ctx.stroke();
  // Tick marks.
  ctx.strokeStyle = '#5A4632';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(a) * (c.r - 7), c.y + Math.sin(a) * (c.r - 7));
    ctx.lineTo(c.x + Math.cos(a) * (c.r - 2), c.y + Math.sin(a) * (c.r - 2));
    ctx.stroke();
  }
  // Hands: hour, minute. The second hand ticks once a second.
  const [hh, mm] = c.hands;
  const minA = ((mm / 60) * Math.PI * 2) - Math.PI / 2;
  const hrA = (((hh % 12) / 12) * Math.PI * 2) - Math.PI / 2;
  const secA = ((Math.floor(now / 1000) % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241A12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + Math.cos(hrA) * c.r * 0.5, c.y + Math.sin(hrA) * c.r * 0.5);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + Math.cos(minA) * (c.r - 6), c.y + Math.sin(minA) * (c.r - 6));
  ctx.stroke();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + Math.cos(secA) * (c.r - 4), c.y + Math.sin(secA) * (c.r - 4));
  ctx.stroke();
  ctx.fillStyle = '#241A12';
  ellipse(ctx, c.x, c.y, 3, 3);
  ctx.fill();
  ctx.restore();
}

// --- Elias ------------------------------------------------------------------

function drawEliasPortrait(ctx, x, y, size) {
  // 64px bust for the dialogue panel: white hair, round glasses, mustache.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.walnutDark;
  rr(ctx, -size / 2, -size / 2, size, size, 8);
  ctx.fill();
  ctx.fillStyle = '#E8D9B8';
  ellipse(ctx, 0, 6, 17, 20);
  ctx.fill();
  ctx.fillStyle = '#F4F4F0';
  ellipse(ctx, 0, -12, 19, 12);
  ctx.fill();
  ctx.fillStyle = '#F4F4F0';
  ellipse(ctx, -16, 2, 6, 12);
  ctx.fill();
  ellipse(ctx, 16, 2, 6, 12);
  ctx.fill();
  ctx.strokeStyle = '#241A12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-8, 4, 7, 0, Math.PI * 2);
  ctx.arc(8, 4, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 4);
  ctx.lineTo(1, 4);
  ctx.stroke();
  ctx.fillStyle = '#E8E0CC';
  ellipse(ctx, 0, 15, 10, 4);
  ctx.fill();
  ctx.restore();
}

function drawElias(ctx, state, now) {
  const pose = state.eliasPose;
  const baseX = pose === 'wind' ? 900 : 335;
  const baseY = 510;
  const bob = Math.sin(now / 900) * 2;
  ctx.save();
  ctx.translate(baseX, baseY + bob);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 95, 12);
  ctx.fill();

  // Apron (light) under the rust vest.
  ctx.fillStyle = '#EADFC6';
  ctx.beginPath();
  ctx.moveTo(-52, -150);
  ctx.quadraticCurveTo(0, -168, 52, -150);
  ctx.lineTo(46, -8);
  ctx.quadraticCurveTo(0, 4, -46, -8);
  ctx.closePath();
  ctx.fill();

  // Rust vest, hunched shoulders.
  ctx.fillStyle = '#A85B32';
  ctx.beginPath();
  ctx.moveTo(-62, -160);
  ctx.quadraticCurveTo(-78, -120, -58, -60);
  ctx.lineTo(-40, -8);
  ctx.lineTo(40, -8);
  ctx.lineTo(58, -60);
  ctx.quadraticCurveTo(78, -120, 62, -160);
  ctx.quadraticCurveTo(0, -185, -62, -160);
  ctx.closePath();
  ctx.fill();
  // Vest buttons.
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 0, -130 + i * 34, 4, 4);
    ctx.fill();
  }
  // Shirt sleeves.
  ctx.fillStyle = '#EADFC6';
  ctx.beginPath();
  ctx.moveTo(-62, -158);
  ctx.quadraticCurveTo(-92, -120, -78, -70);
  ctx.lineTo(-58, -62);
  ctx.quadraticCurveTo(-66, -110, -48, -140);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(62, -158);
  ctx.quadraticCurveTo(92, -120, 78, -70);
  ctx.lineTo(58, -62);
  ctx.quadraticCurveTo(66, -110, 48, -140);
  ctx.closePath();
  ctx.fill();

  // Head: skin, big white hair, mustache, round glasses, brows, nose.
  ctx.fillStyle = '#E8C9A0';
  ellipse(ctx, 0, -215, 34, 40);
  ctx.fill();
  ctx.fillStyle = '#F4F4F0';
  ctx.beginPath();
  ctx.ellipse(0, -238, 38, 26, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, -34, -222, 10, 22);
  ctx.fill();
  ellipse(ctx, 34, -222, 10, 22);
  ctx.fill();
  // Brows.
  ctx.strokeStyle = '#F4F4F0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-24, -232);
  ctx.lineTo(-8, -228);
  ctx.moveTo(8, -228);
  ctx.lineTo(24, -232);
  ctx.stroke();
  // Round glasses.
  ctx.strokeStyle = '#2A1D12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-14, -216, 11, 0, Math.PI * 2);
  ctx.arc(14, -216, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-3, -216);
  ctx.lineTo(3, -216);
  ctx.stroke();
  // Eyes behind glass.
  ctx.fillStyle = '#241A12';
  ellipse(ctx, -14, -216, 2.5, 3.5);
  ctx.fill();
  ellipse(ctx, 14, -216, 2.5, 3.5);
  ctx.fill();
  // Nose.
  ctx.strokeStyle = '#B98A5E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -214);
  ctx.quadraticCurveTo(4, -202, 0, -198);
  ctx.stroke();
  // Mustache.
  ctx.fillStyle = '#EFEDE6';
  ellipse(ctx, -9, -192, 12, 5);
  ctx.fill();
  ellipse(ctx, 9, -192, 12, 5);
  ctx.fill();
  // Warm rim light on the face edge.
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -215, 35, -0.6, 0.9);
  ctx.stroke();

  // Hands, separate from the torso.
  if (pose === 'point') {
    // Right arm extended toward the drawer.
    ctx.strokeStyle = '#EADFC6';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(58, -120);
    ctx.lineTo(150, -88);
    ctx.stroke();
    ctx.fillStyle = '#E8C9A0';
    ellipse(ctx, 156, -86, 11, 9);
    ctx.fill();
    ctx.strokeStyle = '#E8C9A0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(164, -88);
    ctx.lineTo(178, -90);
    ctx.stroke();
  } else if (pose === 'wind') {
    // Both hands on the crank at the clock's winding hole.
    ctx.strokeStyle = '#EADFC6';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(58, -120);
    ctx.lineTo(96, -96);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-58, -120);
    ctx.lineTo(-30, -150);
    ctx.stroke();
    ctx.fillStyle = '#E8C9A0';
    ellipse(ctx, 98, -94, 11, 9);
    ctx.fill();
    ellipse(ctx, -30, -154, 11, 9);
    ctx.fill();
  } else {
    // Hands resting on the bench, one holding a loupe.
    ctx.fillStyle = '#E8C9A0';
    ellipse(ctx, -58, -62, 13, 10);
    ctx.fill();
    ellipse(ctx, 58, -62, 13, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(58, -78, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(58, -66);
    ctx.lineTo(58, -52);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Grandfather clock ------------------------------------------------------

function drawGrandfatherClock(ctx, state, now) {
  const { x, y, w, h } = HOTSPOTS.clock.rect;
  const cx = x + w / 2;
  // Case: tall dark walnut with gold trim.
  ctx.fillStyle = PALETTE.walnutDark;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 8);
  ctx.stroke();
  // Hood + cream dial.
  ctx.fillStyle = '#6B4A35';
  rr(ctx, x + 14, y + 14, w - 28, 150, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ellipse(ctx, cx, y + 92, 62, 62);
  ctx.fill();
  ctx.strokeStyle = '#3A2A1A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, y + 92, 62, 0, Math.PI * 2);
  ctx.stroke();
  // Dial ticks + numerals at 12/3/6/9.
  ctx.fillStyle = '#3A2A1A';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', cx, y + 48);
  ctx.fillText('3', cx + 44, y + 97);
  ctx.fillText('6', cx, y + 146);
  ctx.fillText('9', cx - 44, y + 97);
  // Hands: they meet at twelve only when the clock is wound.
  const mins = state.ended ? 0 : state.minutesToMidnight;
  const minA = ((60 - mins) / 60) * Math.PI * 2 - Math.PI / 2;
  const hrA = ((11 + (60 - mins) / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241A12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, y + 92);
  ctx.lineTo(cx + Math.cos(hrA) * 30, y + 92 + Math.sin(hrA) * 30);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, y + 92);
  ctx.lineTo(cx + Math.cos(minA) * 48, y + 92 + Math.sin(minA) * 48);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, cx, y + 92, 5, 5);
  ctx.fill();
  // Winding hole: brass keyhole in the middle of the case.
  const wy = y + 205;
  ctx.fillStyle = '#1E120A';
  ellipse(ctx, cx, wy, 13, 13);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, cx, wy - 2, 7, 7);
  ctx.fill();
  ctx.fillRect(cx - 2, wy, 4, 12);
  // Pendulum window + swinging brass pendulum.
  ctx.fillStyle = '#241610';
  rr(ctx, x + 30, y + 230, w - 60, h - 250, 6);
  ctx.fill();
  const swing = (state.wound || state.ended ? 1 : 0.25) * Math.sin(now / 620) * 0.16;
  ctx.save();
  ctx.translate(cx, y + 240);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 120);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 0, 132, 22, 26);
  ctx.fill();
  ctx.fillStyle = '#8A6A20';
  ellipse(ctx, 0, 132, 14, 18);
  ctx.fill();
  ctx.restore();
  // Base + feet.
  ctx.fillStyle = '#2A1B12';
  rr(ctx, x + 8, y + h - 22, w - 16, 16, 4);
  ctx.fill();
}

// --- Drawer + cat -----------------------------------------------------------

function drawDrawer(ctx, state) {
  const { x, y, w, h } = HOTSPOTS.drawer.rect;
  if (state.drawerOpen) {
    // Open drawer: dark red velvet interior, crank resting inside.
    ctx.fillStyle = '#1E120A';
    rr(ctx, x - 6, y - 6, w + 12, h + 30, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.velvet;
    rr(ctx, x, y, w, h + 18, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h + 18, 4);
    ctx.stroke();
    if (!state.crankTaken) {
      // The winding crank.
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2 + 4);
      ctx.rotate(-0.25);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(52, 0, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ellipse(ctx, -48, 0, 9, 9);
      ctx.fill();
      ctx.restore();
    }
    // Drawer front, pulled out below.
    ctx.fillStyle = '#6B4A35';
    rr(ctx, x + 10, y + h + 18, w - 20, 20, 4);
    ctx.fill();
  } else {
    // Closed drawer front with a proud brass keyhole.
    ctx.fillStyle = '#6B4A35';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#3A2620';
    ctx.lineWidth = 2;
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 4);
    ctx.stroke();
    ctx.fillStyle = '#1E120A';
    ellipse(ctx, x + w / 2, y + h / 2 - 6, 11, 11);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, x + w / 2, y + h / 2 - 8, 6, 6);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2 - 2, 4, 12);
    // Handle.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 26, y + h - 22);
    ctx.lineTo(x + w / 2 + 26, y + h - 22);
    ctx.stroke();
  }
}

function drawCat(ctx, state, now) {
  const { x, y, w, h } = HOTSPOTS.cat.rect;
  const cx = x + w / 2;
  const cy = y + h / 2;
  // Lighter blue-grey fur with a warm rim so the cat reads against the floor.
  const fur = '#5B5570';
  const rim = 'rgba(242, 182, 109, 0.8)';
  ctx.save();
  if (!state.catAwake) {
    // Curled, asleep: one clear silhouette, closed eye, tail wrapped.
    ctx.fillStyle = fur;
    ellipse(ctx, cx, cy + 8, 62, 30);
    ctx.fill();
    ellipse(ctx, cx - 38, cy - 12, 24, 22);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy - 26);
    ctx.lineTo(cx - 48, cy - 44);
    ctx.lineTo(cx - 38, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 30);
    ctx.lineTo(cx - 20, cy - 46);
    ctx.lineTo(cx - 12, cy - 28);
    ctx.closePath();
    ctx.fill();
    // Warm rim along the back.
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 62, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    // Closed eye + whiskers.
    ctx.strokeStyle = '#241E2C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 34, cy - 10, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(243, 226, 194, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 58, cy - 2);
    ctx.lineTo(cx - 74, cy - 6);
    ctx.moveTo(cx - 58, cy + 4);
    ctx.lineTo(cx - 74, cy + 6);
    ctx.stroke();
    // "Z" puffs.
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('z', cx + 30, cy - 34 - Math.sin(now / 800) * 3);
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('z', cx + 44, cy - 46 - Math.sin(now / 800 + 1) * 3);
  } else {
    // Sitting upright: haunches low, chest and head high, tail up.
    ctx.fillStyle = fur;
    ellipse(ctx, cx, cy + 16, 44, 24);
    ctx.fill();
    ellipse(ctx, cx - 4, cy - 12, 22, 30);
    ctx.fill();
    // Ears, tall and apart so the head reads.
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 34);
    ctx.lineTo(cx - 20, cy - 56);
    ctx.lineTo(cx - 8, cy - 36);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 38);
    ctx.lineTo(cx + 8, cy - 58);
    ctx.lineTo(cx + 16, cy - 36);
    ctx.closePath();
    ctx.fill();
    // Warm rim along the chest.
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 12, 22, -Math.PI * 0.4, Math.PI * 0.3);
    ctx.stroke();
    // Tail, up and twitching.
    const twitch = Math.sin(now / 300) * 8;
    ctx.strokeStyle = fur;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 38, cy + 24);
    ctx.quadraticCurveTo(cx + 64, cy + 6, cx + 58 + twitch, cy - 28);
    ctx.stroke();
    // Open eyes (gold) + nose + whiskers.
    ctx.fillStyle = PALETTE.amber;
    ellipse(ctx, cx - 12, cy - 16, 4, 5);
    ctx.fill();
    ellipse(ctx, cx + 4, cy - 16, 4, 5);
    ctx.fill();
    ctx.fillStyle = '#D88945';
    ellipse(ctx, cx - 4, cy - 4, 4, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243, 226, 194, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 4);
    ctx.lineTo(cx - 38, cy - 8);
    ctx.moveTo(cx - 22, cy + 2);
    ctx.lineTo(cx - 38, cy + 4);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Inventory items ---------------------------------------------------------

function drawKeyIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6, -4, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3, -4);
  ctx.lineTo(20, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, -4);
  ctx.lineTo(13, 4);
  ctx.moveTo(19, -4);
  ctx.lineTo(19, 4);
  ctx.stroke();
  ctx.restore();
}

function drawOilIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  // Little bottle with a brass cap.
  ctx.fillStyle = '#7FB3A3';
  rr(ctx, -9, -6, 18, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#4E7A6E';
  rr(ctx, -9, 4, 18, 14, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -5, -16, 10, 10, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-6, -2, 3, 16);
  ctx.restore();
}

function drawCrankIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(22, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, -20, 0, 5, 5);
  ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, s) {
  if (id === 'key') drawKeyIcon(ctx, x, y, s);
  else if (id === 'oil') drawOilIcon(ctx, x, y, s);
  else if (id === 'crank') drawCrankIcon(ctx, x, y, s);
}

// --- Panels ------------------------------------------------------------------

function drawDialoguePanel(ctx, state) {
  const d = LAYOUT.dialogue;
  ctx.fillStyle = PALETTE.walnut;
  rr(ctx, d.x, d.y, d.w, d.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.w, d.h, 12);
  ctx.stroke();
  // Elias portrait, 64px, at the left.
  drawEliasPortrait(ctx, d.x + 52, d.y + d.h / 2, 64);
  // Speaker name + up to two lines of parchment text.
  text(ctx, state.dialogue.speaker.toUpperCase(), d.x + 100, d.y + 28, 'bold 14px Georgia, serif', PALETTE.amber);
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, d.w - 140);
  lines.forEach((line, i) => {
    text(ctx, line, d.x + 100, d.y + 54 + i * 24, '18px Georgia, serif', PALETTE.parchment);
  });
}

function drawInventoryBar(ctx, state, hover) {
  const b = LAYOUT.inventory;
  ctx.fillStyle = PALETTE.plumDark;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5A4A5E';
  ctx.lineWidth = 1.5;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, 'INVENTORY', b.x + 18, b.y + 30, 'bold 14px Georgia, serif', PALETTE.amber);
  text(ctx, 'click an item, then a hotspot  ·  1 / 2 / 3 select  ·  Esc put away', b.x + 150, b.y + 30, '13px Georgia, serif', '#9A8FA3');
  // Slots in inventory order: brass key first, clock oil second. The clock
  // readout sits LEFT of the first slot so it never collides with an icon.
  const slot = 42;
  const firstSlotX = b.x + b.w - 30 - state.inventory.length * (slot + 14);
  const mins = state.minutesToMidnight;
  const hh = 11 + Math.floor((60 - mins) / 60);
  const mm = (60 - mins) % 60;
  const clockText = state.ended ? 'MIDNIGHT — THE BELLS RING' : `${hh}:${String(mm).padStart(2, '0')} PM · ${mins} MIN TO MIDNIGHT`;
  text(ctx, clockText, firstSlotX - 18, b.y + 30, 'bold 14px Georgia, serif', state.ended ? PALETTE.amber : PALETTE.parchment, 'right');
  state.inventory.forEach((id, i) => {
    const sx = b.x + b.w - 30 - (state.inventory.length - i) * (slot + 14);
    const sy = b.y + (b.h - slot) / 2 - 4;
    ctx.fillStyle = '#2E2836';
    rr(ctx, sx, sy, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === id ? PALETTE.amber : '#6A5E70';
    ctx.lineWidth = state.selected === id ? 3 : 1.5;
    rr(ctx, sx, sy, slot, slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + slot / 2, sy + slot / 2, slot);
    const shortName = id === 'crank' ? 'CRANK' : ITEMS[id].name.toUpperCase();
    text(ctx, shortName, sx + slot / 2, sy + slot + 11, '8px Georgia, serif', '#9A8FA3', 'center');
  });
}

// --- Hotspot markers ----------------------------------------------------------

function drawHotspotMarkers(ctx, state, hover) {
  for (const key of Object.keys(HOTSPOTS)) {
    const hs = key === 'elias'
      ? { ...HOTSPOTS[key], ...eliasGeometry(state.eliasPose) }
      : HOTSPOTS[key];
    const isHover = hover === key;
    // Permanent thin gold outline around the usable area.
    ctx.strokeStyle = isHover ? PALETTE.amber : 'rgba(216, 137, 69, 0.85)';
    ctx.lineWidth = isHover ? 3 : 1.5;
    ctx.setLineDash([6, 4]);
    rr(ctx, hs.rect.x, hs.rect.y, hs.rect.w, hs.rect.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // Small diamond marker.
    const m = hs.marker;
    ctx.fillStyle = isHover ? PALETTE.amber : PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - 7);
    ctx.lineTo(m.x + 7, m.y);
    ctx.lineTo(m.x, m.y + 7);
    ctx.lineTo(m.x - 7, m.y);
    ctx.closePath();
    ctx.fill();
    // Short plaque label on a dark plate.
    const p = hs.plaque;
    const label = hs.label;
    ctx.font = 'bold 12px Georgia, serif';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(36, 26, 18, 0.9)';
    rr(ctx, p.x - 6, p.y - 4, tw + 12, 22, 5);
    ctx.fill();
    text(ctx, label, p.x, p.y + 12, 'bold 12px Georgia, serif', PALETTE.parchment);
  }
}

// --- Scene --------------------------------------------------------------------

function drawScene(ctx, state, now, hover) {
  // Dusk wall: plum at the top, teal shadow low; warm window glow top-left.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, PALETTE.plum);
  wall.addColorStop(0.55, '#3E3348');
  wall.addColorStop(1, PALETTE.tealDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);

  // Window with evening light (left, top).
  const win = HOTSPOTS.window.rect;
  ctx.fillStyle = '#1E2836';
  rr(ctx, win.x - 8, win.y - 8, win.w + 16, win.h + 16, 8);
  ctx.fill();
  const glow = ctx.createRadialGradient(105, 130, 10, 105, 130, 180);
  glow.addColorStop(0, 'rgba(242, 182, 109, 0.9)');
  glow.addColorStop(0.5, 'rgba(216, 137, 69, 0.45)');
  glow.addColorStop(1, 'rgba(216, 137, 69, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 340, 320);
  ctx.fillStyle = state.ended ? '#1C2A4A' : '#E8A85C';
  rr(ctx, win.x, win.y, win.w, win.h, 6);
  ctx.fill();
  ctx.strokeStyle = '#241A12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(win.x + win.w / 2, win.y);
  ctx.lineTo(win.x + win.w / 2, win.y + win.h);
  ctx.moveTo(win.x, win.y + win.h / 2);
  ctx.lineTo(win.x + win.w, win.y + win.h / 2);
  ctx.stroke();
  // Rooftops in the window.
  ctx.fillStyle = state.ended ? '#101A33' : '#5A3A28';
  ctx.beginPath();
  ctx.moveTo(win.x, win.y + win.h);
  ctx.lineTo(win.x + 40, win.y + 120);
  ctx.lineTo(win.x + 80, win.y + 150);
  ctx.lineTo(win.x + 120, win.y + 118);
  ctx.lineTo(win.x + win.w, win.y + 160);
  ctx.lineTo(win.x + win.w, win.y + win.h);
  ctx.closePath();
  ctx.fill();
  if (state.ended) {
    ctx.fillStyle = '#F2B66D';
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, win.x + 20 + i * 28, win.y + 30 + (i % 2) * 18, 2, 2);
      ctx.fill();
    }
  }

  // Floor: walnut planks + a rug.
  ctx.fillStyle = '#4A2F24';
  ctx.fillRect(0, 452, W, SCENE_H - 452);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x, SCENE_H);
    ctx.stroke();
  }
  ctx.fillStyle = '#5E2A33';
  rr(ctx, 380, 462, 560, 52, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 392, 470, 536, 36, 8);
  ctx.stroke();

  // Wall of clocks.
  for (const c of WALL_CLOCKS) drawWallClock(ctx, c, now);

  // Workbench with lamp, tools and the drawer.
  ctx.fillStyle = '#5A3A26';
  rr(ctx, 180, 380, 740, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#3A2415';
  ctx.fillRect(200, 406, 18, 46);
  ctx.fillRect(880, 406, 18, 46);
  // Bench lamp: brass stem, warm cone of light.
  const lampX = 700;
  const lampFlick = 0.85 + 0.15 * Math.sin(now / 500) * Math.sin(now / 173);
  ctx.save();
  ctx.globalAlpha = lampFlick;
  const lampGlow = ctx.createRadialGradient(lampX, 330, 8, lampX, 330, 150);
  lampGlow.addColorStop(0, 'rgba(242, 182, 109, 0.5)');
  lampGlow.addColorStop(1, 'rgba(242, 182, 109, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lampX - 150, 200, 300, 260);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lampX, 380);
  ctx.lineTo(lampX, 320);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(lampX - 26, 322);
  ctx.lineTo(lampX + 26, 322);
  ctx.lineTo(lampX + 14, 296);
  ctx.lineTo(lampX - 14, 296);
  ctx.closePath();
  ctx.fill();
  // Bench clutter: gears, a loupe, a tiny oil can.
  ctx.fillStyle = PALETTE.brass;
  for (const [gx, gy, gr] of [[480, 366, 12], [508, 372, 8], [452, 374, 7]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5A3A26';
    ellipse(ctx, gx, gy, 3, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
  }
  ctx.fillStyle = '#7FB3A3';
  rr(ctx, 730, 352, 16, 26, 4);
  ctx.fill();

  drawDrawer(ctx, state);
  drawCat(ctx, state, now);
  drawElias(ctx, state, now);
  drawGrandfatherClock(ctx, state, now);

  // Dust motes drifting in the lamp light.
  ctx.fillStyle = 'rgba(243, 226, 194, 0.5)';
  for (let i = 0; i < 14; i++) {
    const dx = 560 + ((i * 53 + now / 60) % 320);
    const dy = 240 + ((i * 97) % 160) + Math.sin(now / 900 + i) * 6;
    ellipse(ctx, dx, dy, 1.6, 1.6);
    ctx.fill();
  }

  drawHotspotMarkers(ctx, state, hover);
}

// --- Ending overlay -----------------------------------------------------------

function drawEnding(ctx, state) {
  // Deep blue night veil over the scene; Elias and the clock stay warm.
  ctx.fillStyle = 'rgba(20, 28, 58, 0.45)';
  ctx.fillRect(0, 0, W, SCENE_H);
  // Bell arcs around the grandfather clock.
  const cx = HOTSPOTS.clock.rect.x + 90;
  const cy = 300;
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = 150 + i * 34 + Math.sin(Date.now() / 400 + i) * 6;
    ctx.globalAlpha = 0.9 - i * 0.25;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.75, -Math.PI * 0.15);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  text(ctx, 'THE BELLS RING', W / 2, 150, 'bold 64px Georgia, serif', PALETTE.amber, 'center');
  text(ctx, 'Midnight came — and the town clock answered.', W / 2, 196, '24px Georgia, serif', PALETTE.parchment, 'center');
  // Dark plate behind the deeds so the list reads over the busy shop.
  const deeds = state.deeds.length ? state.deeds : ['Wound the town clock'];
  const plateH = 64 + deeds.length * 24;
  ctx.fillStyle = 'rgba(36, 26, 18, 0.88)';
  rr(ctx, W / 2 - 300, 218, 600, plateH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  rr(ctx, W / 2 - 300, 218, 600, plateH, 12);
  ctx.stroke();
  text(ctx, `Solved in ${state.turns} moves · ${deeds.length} deeds remembered`, W / 2, 248, '16px Georgia, serif', '#C9BBA6', 'center');
  deeds.forEach((d, i) => {
    text(ctx, '◆ ' + d, W / 2, 280 + i * 24, '16px Georgia, serif', PALETTE.parchment, 'center');
  });
  text(ctx, 'Press R to play again', W / 2, 284 + deeds.length * 24, 'bold 16px Georgia, serif', PALETTE.amber, 'center');
}

// --- Frame ----------------------------------------------------------------------

export function render(ctx, state, now, hover) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.plumDark;
  ctx.fillRect(0, 0, W, H);
  drawScene(ctx, state, now, hover);
  if (state.phase === 'ending') drawEnding(ctx, state);
  drawDialoguePanel(ctx, state);
  drawInventoryBar(ctx, state, hover);
  // Hover tooltip near the cursor.
  if (hover && hover.mouse) {
    const hs = HOTSPOTS[hover.id];
    if (hs) {
      const label = state.selected
        ? `Use ${ITEMS[state.selected].name} on ${hs.name}`
        : hs.name;
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const tx = Math.min(hover.mouse.x + 14, W - tw - 24);
      const ty = Math.max(hover.mouse.y - 34, 8);
      ctx.fillStyle = 'rgba(36, 26, 18, 0.92)';
      rr(ctx, tx - 6, ty - 4, tw + 12, 24, 5);
      ctx.fill();
      text(ctx, label, tx, ty + 13, 'bold 13px Georgia, serif', PALETTE.parchment);
    }
  }
}
