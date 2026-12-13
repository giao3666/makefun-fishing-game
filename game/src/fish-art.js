// Procedural fish painter. Each species is drawn from its body plan in
// fish-data.js: length, height, tail shape, pattern and palette, so a
// sardine, an eel and a sailfish never look like recolors of one sprite.
window.SC = window.SC || {};

SC.drawFish = function (ctx, sp, x, y, size, dir, wiggle, alpha) {
  var L = size * sp.len, H = size * sp.tall;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  var wag = Math.sin(wiggle || 0) * H * 0.16;

  if (sp.tail === "curl") { drawSeahorse(ctx, sp, L, H, wag); ctx.restore(); return; }

  // Tail fin behind the body.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  var tx = -L * 0.46;
  if (sp.tail === "fork") {
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - L * 0.26, -H * 0.58 + wag, tx - L * 0.32, -H * 0.64 + wag);
    ctx.quadraticCurveTo(tx - L * 0.16, 0, tx - L * 0.32, H * 0.64 + wag);
    ctx.quadraticCurveTo(tx - L * 0.26, H * 0.58 + wag, tx, 0);
  } else if (sp.tail === "point") {
    ctx.moveTo(tx + L * 0.1, -H * 0.3);
    ctx.quadraticCurveTo(tx - L * 0.42, wag, tx + L * 0.1, H * 0.3);
    ctx.quadraticCurveTo(tx - L * 0.05, 0, tx + L * 0.1, -H * 0.3);
  } else {
    ctx.moveTo(tx, -H * 0.18);
    ctx.quadraticCurveTo(tx - L * 0.38, -H * 0.62 + wag, tx - L * 0.34, wag);
    ctx.quadraticCurveTo(tx - L * 0.38, H * 0.62 + wag, tx, H * 0.18);
    ctx.quadraticCurveTo(tx - L * 0.1, 0, tx, -H * 0.18);
  }
  ctx.fill();

  // Sailfish dorsal sail.
  if (sp.sail) {
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.34, -H * 0.34);
    ctx.quadraticCurveTo(-L * 0.05, -H * 1.5, L * 0.3, -H * 0.42);
    ctx.quadraticCurveTo(0, -H * 0.62, -L * 0.34, -H * 0.34);
    ctx.fill();
  }

  // Body: a tapered lens, nose to the right.
  var grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.18, -H * 0.58, -L * 0.28, -H * 0.34);
  ctx.quadraticCurveTo(-L * 0.5, -H * 0.12, -L * 0.5, 0);
  ctx.quadraticCurveTo(-L * 0.5, H * 0.12, -L * 0.28, H * 0.34);
  ctx.quadraticCurveTo(L * 0.18, H * 0.58, L * 0.5, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(8,60,90,0.25)";
  ctx.lineWidth = Math.max(1, size * 0.012);
  ctx.stroke();

  // Patterns, clipped to the body.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp.stripe;
  if (sp.pattern === "stripe") {
    ctx.globalAlpha *= 0.85;
    ctx.beginPath();
    ctx.ellipse(-L * 0.02, -H * 0.08, L * 0.46, H * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.pattern === "bands") {
    ctx.globalAlpha *= 0.55;
    for (var b = 0; b < 4; b++) {
      var bx = L * 0.3 - b * L * 0.2;
      ctx.beginPath();
      ctx.ellipse(bx, 0, L * 0.045, H * 0.55, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "spots") {
    ctx.globalAlpha *= 0.6;
    var spots = [[0.25, -0.18], [0.05, 0.05], [-0.15, -0.22], [-0.32, 0.02], [0.32, 0.16], [-0.05, -0.3]];
    for (var s = 0; s < spots.length; s++) {
      ctx.beginPath();
      ctx.arc(spots[s][0] * L, spots[s][1] * H, size * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Dorsal and pectoral fins.
  ctx.fillStyle = sp.fin;
  if (!sp.sail) {
    ctx.beginPath();
    ctx.moveTo(-L * 0.18, -H * 0.4);
    ctx.quadraticCurveTo(L * 0.02, -H * 0.85, L * 0.2, -H * 0.44);
    ctx.quadraticCurveTo(0, -H * 0.34, -L * 0.18, -H * 0.4);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(L * 0.08, H * 0.22, L * 0.13, H * 0.16, 0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fill();

  // Marlin bill / leviathan crown.
  if (sp.bill) {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(2, size * 0.03);
    ctx.beginPath();
    ctx.moveTo(L * 0.48, -H * 0.04);
    ctx.lineTo(L * 0.95, -H * 0.1);
    ctx.stroke();
  }
  if (sp.crown) {
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath();
    var cx = L * 0.3, cy = -H * 0.52, cw = L * 0.16;
    ctx.moveTo(cx - cw, cy);
    ctx.lineTo(cx - cw, cy - H * 0.3); ctx.lineTo(cx - cw * 0.4, cy - H * 0.12);
    ctx.lineTo(cx, cy - H * 0.38); ctx.lineTo(cx + cw * 0.4, cy - H * 0.12);
    ctx.lineTo(cx + cw, cy - H * 0.3); ctx.lineTo(cx + cw, cy);
    ctx.closePath(); ctx.fill();
  }

  // Gill curve, eye, mouth.
  ctx.strokeStyle = "rgba(8,60,90,0.35)";
  ctx.lineWidth = Math.max(1, size * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.26, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.14, size * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#12303f";
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, size * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(8,60,90,0.5)";
  ctx.beginPath();
  ctx.arc(L * 0.44, H * 0.08, size * 0.045, 0.3, 2.2);
  ctx.stroke();
  ctx.restore();
};

function drawSeahorse(ctx, sp, L, H, wag) {
  ctx.strokeStyle = sp.body;
  ctx.lineCap = "round";
  ctx.lineWidth = L * 0.34;
  ctx.beginPath();
  ctx.moveTo(L * 0.1, -H * 0.42);
  ctx.quadraticCurveTo(-L * 0.32, -H * 0.1, -L * 0.05, H * 0.22);
  ctx.quadraticCurveTo(L * 0.22, H * 0.48, -L * 0.12 + wag * 0.4, H * 0.5);
  ctx.stroke();
  ctx.lineWidth = L * 0.16;
  ctx.beginPath();
  ctx.moveTo(L * 0.1, -H * 0.42);
  ctx.lineTo(L * 0.52, -H * 0.34);
  ctx.stroke();
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.ellipse(-L * 0.3, -H * 0.05, L * 0.2, H * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#12303f";
  ctx.beginPath(); ctx.arc(L * 0.16, -H * 0.46, L * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = sp.stripe;
  ctx.lineWidth = L * 0.05;
  for (var i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-L * 0.08, -H * 0.12 + i * H * 0.18, L * 0.2, -0.6, 1.4);
    ctx.stroke();
  }
}
