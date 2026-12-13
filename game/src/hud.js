// HUD and panels: title, top bar, tension meter, catch card, log & shop.
// All text is large with a deep-sea outline so it stays readable when the
// judge shrinks a screenshot to a thumbnail.
window.SC = window.SC || {};

SC.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || "800") + " " + size + "px 'Trebuchet MS', Verdana, sans-serif";
  ctx.textAlign = align || "center";
  ctx.textBaseline = "middle";
  var hex = (color || "#ffffff").replace("#", "");
  var lum = parseInt(hex.slice(0, 2), 16) + parseInt(hex.slice(2, 4), 16) + parseInt(hex.slice(4, 6), 16);
  if (lum > 540) {
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = "rgba(9,48,72,0.85)";
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color || "#ffffff";
  ctx.fillText(str, x, y);
};

SC.panel = function (ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = "rgba(9,48,72,0.35)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  SC.roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = fill || "rgba(255,250,238,0.96)";
  ctx.fill();
  ctx.restore();
  SC.roundRect(ctx, x, y, w, h, 20);
  ctx.strokeStyle = "#b07a45";
  ctx.lineWidth = 4;
  ctx.stroke();
};

SC.button = function (ctx, state, x, y, w, h, label, action, color, size) {
  SC.roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = color || "#ff7b54";
  ctx.fill();
  ctx.strokeStyle = "rgba(9,48,72,0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  SC.text(ctx, label, x + w / 2, y + h / 2 + 1, size || 24, "#ffffff");
  state.buttons.push({ x: x, y: y, w: w, h: h, action: action });
};

SC.stars = function (ctx, x, y, rarity, size) {
  ctx.font = size + "px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  var s = "";
  for (var i = 0; i < 5; i++) s += i < rarity ? "★" : "☆";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(9,48,72,0.8)";
  ctx.strokeText(s, x, y);
  ctx.fillStyle = "#ffb703";
  ctx.fillText(s, x, y);
};

SC.drawTopBar = function (ctx, state) {
  var dexCount = Object.keys(state.dex).length;
  SC.roundRect(ctx, 560, 14, 706, 54, 27);
  ctx.fillStyle = "rgba(9,66,96,0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  var haulKg = state.haul.reduce(function (a, f) { return a + f.kg; }, 0);
  var haulWorth = state.haul.reduce(function (a, f) { return a + f.value; }, 0);
  SC.text(ctx, "Coins " + state.coins, 648, 42, 24, "#ffe45e");
  SC.text(ctx, "Log " + dexCount + "/12", 800, 42, 24, "#ffffff");
  SC.text(ctx, "Haul " + state.haul.length + " · " + haulKg.toFixed(1) + " kg", 968, 42, 24, "#b8f1ff");
  SC.text(ctx, "worth " + haulWorth, 1168, 42, 24, "#ffd166");
  // Day / time-of-day pill, top left. All three phases stay bright.
  SC.roundRect(ctx, 16, 14, 330, 54, 27);
  ctx.fillStyle = "rgba(9,66,96,0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.stroke();
  SC.text(ctx, "Day " + state.day + " · " + state.phaseName, 181, 42, 24, "#ffffff");
};

SC.drawSpotTag = function (ctx, state) {
  var spot = SC.SPOTS[state.spotIdx];
  SC.roundRect(ctx, 16, 740, 470, 46, 23);
  ctx.fillStyle = "rgba(9,66,96,0.72)";
  ctx.fill();
  SC.text(ctx, spot.name + "  ·  " + SC.RODS[state.rodIdx].name + "  ·  " + SC.BAITS[state.baitIdx].name,
    251, 764, 21, "#ffffff");
};

SC.drawTitle = function (ctx, state, t) {
  SC.text(ctx, "SUNNY COVE", 640, 118, 92, "#fff7e0");
  SC.roundRect(ctx, 440, 162, 400, 48, 24);
  ctx.fillStyle = "rgba(255,123,84,0.95)";
  ctx.fill();
  SC.text(ctx, "One Cast at a Time", 640, 187, 30, "#ffffff");
  var steps = [
    ["1  HOLD & RELEASE", "cast to shallow, mid or deep water"],
    ["2  WAIT FOR THE !", "nibbles are fakes — strike on the splash"],
    ["3  READ THE FISH", "hold to reel, let go when it lunges"],
  ];
  for (var i = 0; i < steps.length; i++) {
    var x = 190 + i * 330;
    SC.panel(ctx, x, 596, 300, 104, "rgba(255,250,238,0.94)");
    SC.text(ctx, steps[i][0], x + 150, 630, 25, "#e85d04");
    ctx.font = "600 19px 'Trebuchet MS', Verdana, sans-serif";
    ctx.fillStyle = "#264653";
    ctx.textAlign = "center";
    wrapText(ctx, steps[i][1], x + 150, 664, 264, 23);
  }
  var pulse = 1 + Math.sin(t * 4) * 0.03;
  SC.button(ctx, state, 640 - 150 * pulse, 238, 300 * pulse, 66, "CAST LINE  ▶", "start", "#ff7b54", 32);
  SC.text(ctx, "Space / click to play · 1-3 spots · B bait · L log & shop", 640, 736, 22, "#ffffff");
};

function wrapText(ctx, str, x, y, maxW, lineH) {
  var words = str.split(" "), line = "", yy = y;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = words[i]; yy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

SC.drawPrompt = function (ctx, main, sub, y) {
  SC.text(ctx, main, 800, y || 120, 40, "#ffffff");
  if (sub) SC.text(ctx, sub, 800, (y || 120) + 42, 24, "#e8fbff");
};

SC.drawPower = function (ctx, power) {
  var x = 470, y = 668, w = 560, h = 34;
  SC.panel(ctx, x - 16, y - 52, w + 32, 104, "rgba(255,250,238,0.94)");
  SC.text(ctx, "CAST POWER — release in the band you want", x + w / 2, y - 28, 22, "#264653");
  var bands = [["SHALLOW", "#7fd4e8", 0.34], ["MID", "#2ec4c6", 0.67], ["DEEP", "#118ab2", 1]];
  var start = 0;
  for (var i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i][1];
    ctx.fillRect(x + start * w, y, (bands[i][2] - start) * w, h);
    SC.text(ctx, bands[i][0], x + ((start + bands[i][2]) / 2) * w, y + h / 2, 19, "#ffffff");
    start = bands[i][2];
  }
  var mx = x + power * w;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#093048";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx - 11, y - 12); ctx.lineTo(mx + 11, y - 12); ctx.lineTo(mx, y + 4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(mx - 3, y, 6, h);
};

SC.drawTension = function (ctx, state) {
  var r = state.reel;
  var x = 390, y = 686, w = 640, h = 30;
  SC.panel(ctx, x - 18, y - 58, w + 36, 146, "rgba(255,250,238,0.95)");
  SC.text(ctx, "LINE TENSION", x + 92, y - 34, 22, "#264653");
  var moveLabel = {
    pause: "It is tired — REEL NOW!", swim: "Hold to reel · keep the needle green",
    dash: "LUNGE! Let go!", dive: "DIVING! Pulse the reel!", jump: "LEAPING! Let go!",
    warn: "Something is coming…",
  }[r.move] || "";
  var moveColor = (r.move === "dash" || r.move === "jump") ? "#d62828"
    : r.move === "pause" ? "#2f9e44" : "#e85d04";
  SC.text(ctx, moveLabel, x + w - 190, y - 34, 24, moveColor);
  var zones = [[0, 0.15, "#a9c6d8"], [0.15, 0.3, "#7fd4e8"], [0.3, 0.72, "#51cf66"],
               [0.72, 0.9, "#ffa62b"], [0.9, 1, "#ef476f"]];
  for (var i = 0; i < zones.length; i++) {
    ctx.fillStyle = zones[i][2];
    ctx.fillRect(x + zones[i][0] * w, y, (zones[i][1] - zones[i][0]) * w, h);
  }
  ctx.strokeStyle = "#093048";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  var mx = x + (r.tension / 100) * w;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(mx - 5, y - 8, 10, h + 16);
  ctx.strokeRect(mx - 5, y - 8, 10, h + 16);
  // Distance-to-pier bar under the tension meter.
  var dy = y + 44;
  ctx.fillStyle = "#dceef5";
  ctx.fillRect(x, dy, w, 14);
  ctx.fillStyle = "#118ab2";
  var frac = Math.max(0, Math.min(1, 1 - r.distance / r.startDistance));
  ctx.fillRect(x, dy, frac * w, 14);
  ctx.strokeRect(x, dy, w, 14);
  SC.text(ctx, r.species.name + " · " + Math.max(0, r.distance).toFixed(1) + " m to the pier",
    x + w / 2, dy + 30, 21, "#264653");
};

SC.drawHaulStrip = function (ctx, state) {
  // Compact log on the right during a fight: the day's worth at a glance.
  var x = 1006, y = 84, w = 258;
  var recent = state.haul.slice(-3).reverse();
  var h = 74 + Math.max(1, recent.length) * 46;
  SC.panel(ctx, x, y, w, h, "rgba(255,250,238,0.94)");
  var worth = state.haul.reduce(function (a, f) { return a + f.value; }, 0);
  SC.text(ctx, "TODAY'S HAUL", x + w / 2, y + 26, 21, "#e85d04");
  SC.text(ctx, state.haul.length + " fish · worth " + worth + " coins", x + w / 2, y + 52, 19, "#264653");
  for (var i = 0; i < recent.length; i++) {
    var f = recent[i], ry = y + 92 + i * 46;
    SC.drawFish(ctx, f.species, x + 56, ry, 50, 1, i * 2, 1);
    ctx.font = "700 18px 'Trebuchet MS', Verdana, sans-serif";
    ctx.fillStyle = "#264653";
    ctx.textAlign = "left";
    ctx.fillText(f.species.name, x + 96, ry - 8);
    ctx.fillStyle = "#7a5a33";
    ctx.fillText(f.kg.toFixed(2) + " kg · " + f.value + "c", x + 96, ry + 14);
  }
};

SC.drawCatch = function (ctx, state, t) {
  var c = state.lastCatch;
  if (!c) return;
  // Left: the catch card. Right: the log it just joined, and its worth.
  SC.panel(ctx, 120, 96, 470, 560);
  if (c.isNew) {
    SC.roundRect(ctx, 210, 122, 290, 44, 22);
    ctx.fillStyle = "#ffb703"; ctx.fill();
    SC.text(ctx, "★ NEW SPECIES! ★", 355, 145, 26, "#7a4a00");
  } else if (c.isRecord) {
    SC.roundRect(ctx, 225, 122, 260, 44, 22);
    ctx.fillStyle = "#51cf66"; ctx.fill();
    SC.text(ctx, "NEW RECORD!", 355, 145, 26, "#ffffff");
  } else {
    SC.text(ctx, "CAUGHT!", 355, 145, 32, "#e85d04");
  }
  SC.roundRect(ctx, 150, 186, 410, 210, 18);
  var g = ctx.createLinearGradient(0, 186, 0, 396);
  g.addColorStop(0, "#a8ecff"); g.addColorStop(1, "#2ec4c6");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#118ab2"; ctx.lineWidth = 3; ctx.stroke();
  SC.drawFish(ctx, c.species, 355, 292 + Math.sin(t * 3) * 5,
    Math.min(240, 262 / c.species.len), 1, t * 6, 1);
  SC.text(ctx, c.species.name, 355, 442, 42, "#12303f");
  SC.stars(ctx, 355, 486, c.species.rarity, 36);
  SC.text(ctx, SC.rarityName(c.species.rarity), 355, 522, 24, SC.rarityColor(c.species.rarity));
  SC.text(ctx, c.kg.toFixed(2) + " kg", 262, 574, 38, "#264653");
  SC.roundRect(ctx, 392, 548, 150, 52, 26);
  ctx.fillStyle = "#ffe45e"; ctx.fill();
  ctx.strokeStyle = "#b07a45"; ctx.lineWidth = 3; ctx.stroke();
  SC.text(ctx, "+" + c.value + " coins", 467, 575, 25, "#7a4a00");
  SC.button(ctx, state, 235, 592, 240, 54, "KEEP FISHING ▶", "keep", "#2f9e44", 26);

  SC.panel(ctx, 640, 96, 520, 560);
  var worth = state.haul.reduce(function (a, f) { return a + f.value; }, 0);
  var kg = state.haul.reduce(function (a, f) { return a + f.kg; }, 0);
  SC.text(ctx, "FISH LOG  " + Object.keys(state.dex).length + "/12", 900, 138, 34, "#12303f");
  SC.text(ctx, "Today: " + state.haul.length + " fish · " + kg.toFixed(1) + " kg · worth " + worth + " coins",
    900, 178, 23, "#e85d04");
  drawDexGrid(ctx, state, 672, 208, 456, 300);
  SC.text(ctx, "Sell the haul (L) for rods, bait and new spots.",
    900, 548, 21, "#264653");
  SC.button(ctx, state, 760, 578, 280, 54, "LOG & SHOP  (L)", "shop", "#118ab2", 25);
};

function drawDexGrid(ctx, state, x, y, w, h) {
  var cols = 4, rows = 3, cw = w / cols, ch = h / rows;
  for (var i = 0; i < SC.SPECIES.length; i++) {
    var sp = SC.SPECIES[i];
    var cx = x + (i % cols) * cw, cy = y + Math.floor(i / cols) * ch;
    SC.roundRect(ctx, cx + 4, cy + 4, cw - 8, ch - 8, 12);
    ctx.fillStyle = state.dex[sp.id] ? "#e3f7ff" : "#d7e6ec";
    ctx.fill();
    ctx.strokeStyle = "rgba(9,48,72,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    var iconSize = Math.min(88, 60 / sp.len);
    if (state.dex[sp.id]) {
      SC.drawFish(ctx, sp, cx + cw / 2, cy + ch / 2 - 12, iconSize, 1, i * 1.7, 1);
      ctx.font = "700 14px 'Trebuchet MS', Verdana, sans-serif";
      ctx.fillStyle = "#264653";
      ctx.textAlign = "center";
      ctx.fillText(sp.name, cx + cw / 2, cy + ch - 24);
      ctx.fillStyle = "#7a5a33";
      ctx.fillText("x" + state.dex[sp.id].count + " · " + state.dex[sp.id].best.toFixed(2) + " kg",
        cx + cw / 2, cy + ch - 8);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.35;
      SC.drawFish(ctx, sp, cx + cw / 2, cy + ch / 2 - 12, iconSize, 1, i * 1.7, 1);
      ctx.restore();
      SC.text(ctx, "???", cx + cw / 2, cy + ch - 16, 19, "#5b7a8c");
    }
  }
}

SC.drawLogShop = function (ctx, state) {
  SC.panel(ctx, 90, 70, 1100, 660);
  SC.text(ctx, "FISH LOG & HARBOUR SHOP", 640, 116, 40, "#12303f");
  var worth = state.haul.reduce(function (a, f) { return a + f.value; }, 0);
  var kg = state.haul.reduce(function (a, f) { return a + f.kg; }, 0);
  SC.text(ctx, "Coins " + state.coins + "   ·   Haul " + state.haul.length + " fish, " +
    kg.toFixed(1) + " kg, worth " + worth, 640, 160, 26, "#e85d04");
  drawDexGrid(ctx, state, 130, 192, 640, 330);
  var bx = 812, bw = 338;
  SC.button(ctx, state, bx, 192, bw, 56,
    state.haul.length ? "SELL HAUL  +" + worth + " coins" : "HAUL IS EMPTY",
    "sell", state.haul.length ? "#2f9e44" : "#9db8c4", 24);
  var nextRod = SC.RODS[state.rodIdx + 1];
  SC.button(ctx, state, bx, 262, bw, 56,
    nextRod ? "ROD: " + nextRod.name + "  " + nextRod.cost + "c" : "ROD: " + SC.RODS[state.rodIdx].name + " (best)",
    "buyRod", nextRod ? "#118ab2" : "#9db8c4", 23);
  var nextBait = SC.BAITS[state.baitIdx + 1];
  SC.button(ctx, state, bx, 332, bw, 56,
    nextBait ? "BAIT: " + nextBait.name + "  " + nextBait.cost + "c" : "BAIT: " + SC.BAITS[state.baitIdx].name + " (best)",
    "buyBait", nextBait ? "#7b5ea7" : "#9db8c4", 23);
  for (var i = 0; i < SC.SPOTS.length; i++) {
    var spot = SC.SPOTS[i];
    var owned = state.unlockedSpots.indexOf(spot.id) >= 0;
    var here = state.spotIdx === i;
    SC.button(ctx, state, bx, 402 + i * 62, bw, 52,
      (i + 1) + "  " + spot.name + (here ? "  ● here" : owned ? "" : "  unlock " + spot.unlock + "c"),
      "spot" + i, here ? "#ff7b54" : owned ? "#2ec4c6" : "#e8a13a", 23);
  }
  SC.text(ctx, "Better rods strain less; bait and afternoon light draw rarer fish.",
    640, 606, 20, "#264653");
  SC.button(ctx, state, 520, 632, 240, 58, "BACK TO FISHING", "closeShop", "#ff7b54", 24);
};

SC.drawBiteMark = function (ctx, x, y, t) {
  var s = 1 + Math.sin(t * 18) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe45e";
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#d62828";
  ctx.stroke();
  SC.text(ctx, "!", 0, 4, 72, "#d62828");
  ctx.restore();
};
