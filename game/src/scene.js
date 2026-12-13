// Sunny Cove scene painter: sky, sea cross-section, pier and fisher.
// The water is a bright cutaway so the fish below the surface stay visible
// while you wait for a bite; nothing in the scene ever darkens the frame.
window.SC = window.SC || {};

SC.LAYOUT = { W: 1280, H: 800, horizon: 332, pierY: 540, pierEnd: 452, fisherX: 318 };

SC.drawScene = function (ctx, spot, t, ambient, bubbles) {
  var L = SC.LAYOUT;
  drawSky(ctx, spot, t);
  drawFarShore(ctx, spot, t);
  drawSea(ctx, spot, t);
  drawSeabed(ctx, spot, t);
  drawAmbientFish(ctx, ambient, t);
  drawBubbles(ctx, bubbles);
  drawSurface(ctx, spot, t);
  drawPier(ctx, t);
  drawFisher(ctx, t);
};

function drawSky(ctx, spot, t) {
  var L = SC.LAYOUT;
  var g = ctx.createLinearGradient(0, 0, 0, L.horizon);
  g.addColorStop(0, spot.sky[0]);
  g.addColorStop(1, spot.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, L.W, L.horizon + 2);
  // Sun with a soft halo, top right where it never fights the HUD.
  var sx = 1120, sy = 86;
  var halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150);
  halo.addColorStop(0, "rgba(255,236,160,0.95)");
  halo.addColorStop(0.35, "rgba(255,236,160,0.45)");
  halo.addColorStop(1, "rgba(255,236,160,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = "#ffe45e";
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  // Drifting rounded clouds.
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  var clouds = [[210, 84, 1], [560, 58, 0.75], [830, 118, 0.9], [60, 168, 0.6], [980, 200, 0.55]];
  for (var i = 0; i < clouds.length; i++) {
    var c = clouds[i];
    var cx = ((c[0] + t * 6 * c[2]) % (L.W + 260)) - 130;
    puff(ctx, cx, c[1], 46 * c[2]);
    puff(ctx, cx + 44 * c[2], c[1] + 8, 34 * c[2]);
    puff(ctx, cx - 46 * c[2], c[1] + 10, 30 * c[2]);
  }
  // Two distant gulls.
  ctx.strokeStyle = "rgba(30,90,120,0.65)";
  ctx.lineWidth = 2.4;
  for (var b = 0; b < 2; b++) {
    var gx = 640 + b * 130 + Math.sin(t * 0.4 + b * 2) * 26;
    var gy = 130 + b * 34 + Math.cos(t * 0.9 + b) * 6;
    var flap = Math.sin(t * 6 + b * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 14, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 14, gy + flap);
    ctx.stroke();
  }
}

function puff(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarShore(ctx, spot, t) {
  var L = SC.LAYOUT;
  // Rolling green headland on the right horizon.
  ctx.fillStyle = "#7fc96b";
  ctx.beginPath();
  ctx.moveTo(760, L.horizon);
  ctx.quadraticCurveTo(940, L.horizon - 92, 1090, L.horizon - 58);
  ctx.quadraticCurveTo(1200, L.horizon - 34, L.W, L.horizon - 40);
  ctx.lineTo(L.W, L.horizon);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5da851";
  ctx.beginPath();
  ctx.moveTo(900, L.horizon);
  ctx.quadraticCurveTo(1030, L.horizon - 56, L.W, L.horizon - 26);
  ctx.lineTo(L.W, L.horizon);
  ctx.closePath(); ctx.fill();
  // Lighthouse on the headland.
  var lx = 1018, ly = L.horizon - 66;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(lx - 17, ly); ctx.lineTo(lx - 11, ly - 96);
  ctx.lineTo(lx + 11, ly - 96); ctx.lineTo(lx + 17, ly);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ef476f";
  ctx.fillRect(lx - 14.5, ly - 68, 29, 17);
  ctx.fillRect(lx - 16, ly - 34, 32, 17);
  ctx.fillStyle = "#264653";
  ctx.fillRect(lx - 13, ly - 112, 26, 17);
  ctx.beginPath();
  ctx.moveTo(lx - 17, ly - 112); ctx.lineTo(lx, ly - 132); ctx.lineTo(lx + 17, ly - 112);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe45e";
  ctx.fillRect(lx - 7, ly - 108, 14, 11);
  // Sandy shore bank the hut and palms stand on, behind the pier.
  ctx.fillStyle = "#f2ddae";
  ctx.beginPath();
  ctx.moveTo(0, L.horizon + 26);
  ctx.quadraticCurveTo(190, L.horizon - 16, 430, L.horizon + 18);
  ctx.quadraticCurveTo(480, L.horizon + 30, 470, L.horizon + 44);
  ctx.lineTo(0, L.horizon + 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8fd07a";
  ctx.beginPath();
  ctx.moveTo(0, L.horizon + 14);
  ctx.quadraticCurveTo(190, L.horizon - 24, 420, L.horizon + 8);
  ctx.quadraticCurveTo(200, L.horizon + 22, 0, L.horizon + 30);
  ctx.closePath(); ctx.fill();
  // Little harbour hut behind the pier.
  var hx = 96, hy = L.horizon + 6;
  ctx.fillStyle = "#fff7e6";
  ctx.fillRect(hx, hy - 74, 108, 74);
  ctx.fillStyle = "#e76f51";
  ctx.beginPath();
  ctx.moveTo(hx - 12, hy - 74); ctx.lineTo(hx + 54, hy - 116); ctx.lineTo(hx + 120, hy - 74);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2a9d8f";
  ctx.fillRect(hx + 38, hy - 48, 32, 48);
  ctx.fillStyle = "#bfe8f2";
  ctx.fillRect(hx + 8, hy - 58, 22, 22);
  ctx.fillRect(hx + 78, hy - 58, 22, 22);
  drawPalm(ctx, 252, L.horizon + 8, 1.05, t);
  drawPalm(ctx, 40, L.horizon + 10, 0.8, t + 2);
}

function drawPalm(ctx, x, y, s, t) {
  ctx.strokeStyle = "#8a5a33";
  ctx.lineWidth = 11 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s, y - 74 * s, x + 34 * s, y - 128 * s);
  ctx.stroke();
  var topX = x + 34 * s, topY = y - 128 * s;
  ctx.strokeStyle = "#2f9e44";
  ctx.lineWidth = 7 * s;
  for (var i = 0; i < 6; i++) {
    var a = -2.7 + i * 0.52 + Math.sin(t * 1.3 + i) * 0.04;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * 52 * s, topY + Math.sin(a) * 40 * s - 14 * s,
      topX + Math.cos(a) * 88 * s, topY + Math.sin(a) * 62 * s + 22 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#6f4a24";
  ctx.beginPath(); ctx.arc(topX - 7 * s, topY + 8 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(topX + 8 * s, topY + 10 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
}

function drawSea(ctx, spot, t) {
  var L = SC.LAYOUT;
  var g = ctx.createLinearGradient(0, L.horizon, 0, L.H);
  g.addColorStop(0, spot.sea[0]);
  g.addColorStop(1, spot.sea[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, L.horizon, L.W, L.H - L.horizon);
  // Sunlight shafts slanting through the water.
  ctx.fillStyle = "rgba(255,255,220,0.10)";
  for (var i = 0; i < 5; i++) {
    var x = 520 + i * 150 + Math.sin(t * 0.5 + i * 1.9) * 18;
    ctx.beginPath();
    ctx.moveTo(x, L.horizon);
    ctx.lineTo(x + 54, L.horizon);
    ctx.lineTo(x + 150, L.H);
    ctx.lineTo(x + 40, L.H);
    ctx.closePath(); ctx.fill();
  }
}

function drawSeabed(ctx, spot, t) {
  var L = SC.LAYOUT;
  ctx.fillStyle = spot.sand;
  ctx.beginPath();
  ctx.moveTo(0, L.H);
  ctx.lineTo(0, 742);
  ctx.quadraticCurveTo(340, 716, 680, 738);
  ctx.quadraticCurveTo(1010, 758, L.W, 730);
  ctx.lineTo(L.W, L.H);
  ctx.closePath(); ctx.fill();
  // Coral fans and rocks; denser on the reef.
  var corals = spot.id === "reef"
    ? [[560, 748, "#ff70a6"], [700, 758, "#ff9f1c"], [860, 746, "#c77dff"], [1020, 756, "#ff70a6"], [1180, 744, "#4cc9f0"]]
    : [[640, 756, "#ff9f9f"], [920, 762, "#ffb703"], [1150, 750, "#ff70a6"]];
  for (var i = 0; i < corals.length; i++) drawCoral(ctx, corals[i][0], corals[i][1], corals[i][2], t + i);
  ctx.fillStyle = "rgba(90,110,120,0.55)";
  var rocks = [[500, 766, 34], [790, 772, 44], [1090, 770, 30]];
  for (var r = 0; r < rocks.length; r++) {
    ctx.beginPath();
    ctx.ellipse(rocks[r][0], rocks[r][1], rocks[r][2], rocks[r][2] * 0.42, 0, Math.PI, 0);
    ctx.fill();
  }
  // Swaying seaweed.
  ctx.strokeStyle = "#2f9e6e";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  var weeds = [470, 610, 760, 960, 1120, 1240];
  for (var w = 0; w < weeds.length; w++) {
    var wx = weeds[w], sway = Math.sin(t * 1.6 + w * 1.4) * 12;
    ctx.beginPath();
    ctx.moveTo(wx, 776);
    ctx.quadraticCurveTo(wx + sway, 730, wx + sway * 1.7, 692 - (w % 3) * 16);
    ctx.stroke();
  }
  // Starfish on the sand.
  drawStar(ctx, 880, 778, 13, "#ff8fa3");
  drawStar(ctx, 560, 786, 10, "#ffa62b");
}

function drawCoral(ctx, x, y, color, t) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  var branches = [[0, -46], [-24, -34], [24, -36], [-12, -56], [14, -58]];
  for (var i = 0; i < branches.length; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + branches[i][0] * 0.4, y + branches[i][1] * 0.6,
      x + branches[i][0] + Math.sin(t * 2 + i) * 2, y + branches[i][1]);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + branches[i][0], y + branches[i][1], 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (var i = 0; i < 10; i++) {
    var rad = i % 2 === 0 ? r : r * 0.45;
    var a = -Math.PI / 2 + i * Math.PI / 5;
    var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function drawAmbientFish(ctx, ambient, t) {
  if (!ambient) return;
  for (var i = 0; i < ambient.length; i++) {
    var f = ambient[i];
    SC.drawFish(ctx, f.sp, f.x, f.y + Math.sin(t * 2 + f.phase) * 5,
      f.size, f.dir, t * 7 + f.phase, 0.92);
  }
}

function drawBubbles(ctx, bubbles) {
  if (!bubbles) return;
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 1.6;
  for (var i = 0; i < bubbles.length; i++) {
    var b = bubbles[i];
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawSurface(ctx, spot, t) {
  var L = SC.LAYOUT;
  // Bright foam line where sky meets sea, plus sparkle dashes.
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (var x = 0; x <= L.W; x += 16) {
    var y = L.horizon + Math.sin(x * 0.02 + t * 2.2) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (var i = 0; i < 26; i++) {
    var sx = ((i * 173 + t * 26) % (L.W + 80)) - 40;
    var sy = L.horizon + 16 + (i % 5) * 13;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 26 + (i % 3) * 10, sy);
    ctx.stroke();
  }
}

function drawPier(ctx, t) {
  var L = SC.LAYOUT;
  // Support posts going into the water.
  ctx.fillStyle = "#7a4a26";
  var posts = [36, 150, 264, 378, 438];
  for (var i = 0; i < posts.length; i++) {
    ctx.fillRect(posts[i], L.pierY + 12, 20, 190);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(posts[i] - 4, L.pierY + 66 + Math.sin(t * 2 + i) * 2, 28, 5);
    ctx.fillStyle = "#7a4a26";
  }
  // Deck planks.
  ctx.fillStyle = "#b07a45";
  ctx.fillRect(0, L.pierY, L.pierEnd, 20);
  ctx.fillStyle = "#c98d54";
  ctx.fillRect(0, L.pierY, L.pierEnd, 7);
  ctx.strokeStyle = "rgba(90,52,24,0.55)";
  ctx.lineWidth = 2;
  for (var x = 28; x < L.pierEnd; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, L.pierY + 2); ctx.lineTo(x, L.pierY + 18); ctx.stroke();
  }
  // Tackle box, bucket and a coiled rope: the day's kit on the boards.
  ctx.fillStyle = "#ef476f";
  roundRect(ctx, 96, L.pierY - 34, 74, 34, 6); ctx.fill();
  ctx.fillStyle = "#c9184a";
  roundRect(ctx, 96, L.pierY - 40, 74, 12, 6); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(124, L.pierY - 30, 18, 9);
  ctx.fillStyle = "#118ab2";
  ctx.beginPath();
  ctx.moveTo(196, L.pierY - 36); ctx.lineTo(238, L.pierY - 36);
  ctx.lineTo(232, L.pierY); ctx.lineTo(202, L.pierY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7fd4e8";
  ctx.beginPath(); ctx.ellipse(217, L.pierY - 36, 21, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#d9b380";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(404, L.pierY - 6, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(404, L.pierY - 11, 21, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // Signpost naming the spot is drawn by the HUD so it can change.
}

function drawFisher(ctx, t) {
  var L = SC.LAYOUT;
  var x = L.fisherX, feet = L.pierY;
  var bob = Math.sin(t * 2) * 1.6;
  // Legs and boots.
  ctx.strokeStyle = "#264653";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 4, feet - 62 + bob); ctx.lineTo(x - 14, feet - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feet - 62 + bob); ctx.lineTo(x + 22, feet - 4); ctx.stroke();
  ctx.fillStyle = "#e76f51";
  roundRect(ctx, x - 30, feet - 12, 30, 12, 5); ctx.fill();
  roundRect(ctx, x + 10, feet - 12, 32, 12, 5); ctx.fill();
  // Yellow raincoat body.
  ctx.fillStyle = "#ffd60a";
  ctx.beginPath();
  ctx.moveTo(x - 27, feet - 58 + bob);
  ctx.quadraticCurveTo(x - 32, feet - 128 + bob, x - 8, feet - 142 + bob);
  ctx.lineTo(x + 24, feet - 142 + bob);
  ctx.quadraticCurveTo(x + 38, feet - 104 + bob, x + 30, feet - 58 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(160,110,0,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 6, feet - 140 + bob); ctx.lineTo(x + 8, feet - 62 + bob); ctx.stroke();
  // Head, smile, straw hat.
  ctx.fillStyle = "#ffcf9f";
  ctx.beginPath(); ctx.arc(x + 8, feet - 164 + bob, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#12303f";
  ctx.beginPath(); ctx.arc(x + 18, feet - 168 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b3541e";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 14, feet - 156 + bob, 9, 0.2, 1.9); ctx.stroke();
  ctx.fillStyle = "rgba(255,120,120,0.55)";
  ctx.beginPath(); ctx.arc(x + 26, feet - 156 + bob, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4d58d";
  ctx.beginPath(); ctx.ellipse(x + 6, feet - 184 + bob, 44, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 4, feet - 192 + bob, 24, 15, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ef476f";
  ctx.fillRect(x - 19, feet - 190 + bob, 46, 7);
  // Arms reaching to the rod grip; the rod itself is drawn by the game.
  ctx.strokeStyle = "#f2b705";
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(x + 22, feet - 128 + bob); ctx.lineTo(x + 58, feet - 104 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, feet - 112 + bob); ctx.lineTo(x + 46, feet - 92 + bob); ctx.stroke();
  ctx.fillStyle = "#ffcf9f";
  ctx.beginPath(); ctx.arc(x + 60, feet - 103 + bob, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 48, feet - 91 + bob, 8, 0, Math.PI * 2); ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
SC.roundRect = roundRect;
