// Sunny Cove game logic: one-button casting, a readable bite, and a
// tension duel where each species telegraphs its moves before it lunges,
// dives or leaps, so winning is about reading the fish, not mashing.
window.SC = window.SC || {};

(function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var L = SC.LAYOUT;
  var PHASES = ["Morning Breeze", "High Noon", "Golden Afternoon"];

  var state = {
    mode: "title",
    t: 0, day: 1, castsToday: 0, phaseIdx: 0, phaseName: PHASES[0],
    coins: 30, spotIdx: 0, rodIdx: 0, baitIdx: 0, ownedBaits: [0],
    unlockedSpots: ["pier"], haul: [], dex: {}, buttons: [],
    power: 0, powerDir: 1, holding: false,
    bobber: { x: 830, y: L.horizon + 6, tx: 830, band: "mid" },
    castAnim: 0, waitTimer: 0, waitTotal: 3, nibbles: [], biteTimer: 0,
    hooked: null, reel: null, lastCatch: null,
    missText: "", missTimer: 0, toast: "", toastTimer: 0,
    ambient: [], bubbles: [], ripples: [], droplets: [],
    frozen: false,
  };
  window.__SC_STATE = state;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function spot() { return SC.SPOTS[state.spotIdx]; }
  function toast(msg) { state.toast = msg; state.toastTimer = 2.4; }

  function spawnAmbient() {
    state.ambient = [];
    var pool = SC.SPECIES.filter(function (s) { return s.spots.indexOf(spot().id) >= 0; });
    for (var i = 0; i < 7; i++) {
      var sp = pick(pool);
      state.ambient.push({
        sp: sp, x: rand(500, 1260), y: rand(405, 685),
        size: rand(58, 98), dir: Math.random() < 0.5 ? 1 : -1,
        speed: rand(14, 34), phase: rand(0, 6.28),
      });
    }
    state.bubbles = [];
    for (var b = 0; b < 22; b++) {
      state.bubbles.push({ x: rand(470, 1270), y: rand(360, 760), r: rand(2, 6), v: rand(12, 30) });
    }
  }

  function rollSpecies(band) {
    var bait = SC.BAITS[state.baitIdx];
    var depthOrder = { shallow: 0, mid: 1, deep: 2 };
    var pool = SC.SPECIES.filter(function (s) { return s.spots.indexOf(spot().id) >= 0; });
    var weights = pool.map(function (s) {
      var w = [0, 100, 46, 18, 6, 1.6][s.rarity];
      var dd = Math.abs(depthOrder[s.depth] - depthOrder[band]);
      w *= dd === 0 ? 3 : dd === 1 ? 1 : 0.22;
      if (s.rarity >= 3) w *= 1 + bait.rareBoost;
      if (s.rarity === 2) w *= 1 + bait.rareBoost * 0.4;
      if (state.phaseIdx === 2 && s.rarity >= 3) w *= 1.6;
      if (state.phaseIdx === 0 && s.depth === "shallow") w *= 1.35;
      if (state.phaseIdx === 1 && s.depth === "mid") w *= 1.3;
      return w;
    });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var roll = Math.random() * total;
    for (var i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[0];
  }

  function rollCatch(sp) {
    var norm = Math.pow(Math.random(), 1.55);
    var kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * norm;
    if (state.phaseIdx === 2) kg *= 1.1;
    kg = Math.min(kg, sp.kg[1] * 1.05);
    var value = Math.max(1, Math.round(sp.coins * (0.7 + 0.6 * norm)));
    return { species: sp, kg: kg, value: value, norm: norm };
  }

  function advanceClock() {
    state.castsToday++;
    if (state.castsToday >= 12) {
      state.castsToday = 0;
      state.day++;
      toast("Day " + state.day + " — sell yesterday's haul at the shop (L)!");
    }
    state.phaseIdx = Math.min(2, Math.floor(state.castsToday / 4));
    state.phaseName = PHASES[state.phaseIdx];
  }

  // ---- flow -------------------------------------------------------------
  function startCast() {
    var band = state.power < 0.34 ? "shallow" : state.power < 0.67 ? "mid" : "deep";
    state.bobber.band = band;
    state.bobber.tx = 580 + state.power * 540;
    state.castAnim = 0;
    state.mode = "casting";
    SC.audio.cast();
  }

  function landCast() {
    state.bobber.x = state.bobber.tx;
    state.bobber.y = L.horizon + 6;
    state.hooked = rollCatch(rollSpecies(state.bobber.band));
    state.waitTotal = rand(2.4, 4.6) / (1 + SC.BAITS[state.baitIdx].rareBoost * 0.12);
    state.waitTimer = 0;
    state.nibbles = [state.waitTotal * rand(0.35, 0.5), state.waitTotal * rand(0.68, 0.82)];
    state.mode = "waiting";
    splash(state.bobber.x, L.horizon + 4, 16, 0.7);
    ripple(state.bobber.x, 3);
    SC.audio.plop();
  }

  function startBite() {
    state.mode = "bite";
    state.biteTimer = 1.05 + (state.phaseIdx === 0 ? 0.15 : 0);
    splash(state.bobber.x, L.horizon + 2, 30, 1.2);
    ripple(state.bobber.x, 4);
    SC.audio.bite();
  }

  function hookFish() {
    var sp = state.hooked.species;
    var dist = 8 + state.power * 16;
    state.reel = {
      species: sp, distance: dist, startDistance: dist, tension: 36,
      move: "swim", nextMove: null, moveTimer: 1.7, overTimer: 0, slackTimer: 0,
      fishX: state.bobber.x, fishY: 470, jumpT: 0, tickTimer: 0,
    };
    state.mode = "reeling";
    splash(state.bobber.x, L.horizon + 2, 24, 1);
    SC.audio.hook();
  }

  function chooseMove() {
    var sp = state.reel.species;
    var table = {
      calm: ["pause", "swim", "swim", "pause"],
      surger: ["dash", "swim", "jump", "pause", "dash"],
      diver: ["dive", "swim", "dash", "pause", "dive"],
      weaver: ["jump", "dive", "swim", "pause", "jump"],
    }[sp.behavior];
    var next = pick(table);
    if (next === "pause" || next === "swim") {
      state.reel.move = next;
      state.reel.moveTimer = next === "pause" ? rand(1.5, 2.2) : rand(1.6, 2.4);
    } else {
      // Telegraph first: bubbles, a ring on the surface, a rising tone.
      state.reel.move = "warn";
      state.reel.nextMove = next;
      state.reel.moveTimer = 0.45;
      SC.audio.surge();
    }
  }

  function beginMove(move) {
    var r = state.reel;
    r.move = move;
    r.moveTimer = { dash: rand(1.1, 1.7), dive: rand(1.5, 2.2), jump: 0.85 }[move] || 1.6;
    if (move === "jump") {
      r.jumpT = 0;
      splash(r.fishX, L.horizon + 2, 34, 1.3);
      SC.audio.plop();
      if (state.holding) r.tension += 14; // head-shake punishes a tight line
    }
  }

  function finishCatch() {
    var c = state.hooked;
    var entry = state.dex[c.species.id];
    c.isNew = !entry;
    c.isRecord = !!entry && c.kg > entry.best;
    if (!entry) state.dex[c.species.id] = { count: 1, best: c.kg };
    else { entry.count++; entry.best = Math.max(entry.best, c.kg); }
    state.haul.push(c);
    state.lastCatch = c;
    state.mode = "catch";
    splash(500, L.horizon + 2, 40, 1.4);
    SC.audio.catchJingle(c.species.rarity);
    advanceClock();
  }

  function miss(text, sound) {
    state.missText = text;
    state.missTimer = 1.5;
    state.mode = "miss";
    if (sound === "snap") SC.audio.snap(); else SC.audio.escape();
    advanceClock();
  }

  // ---- update -----------------------------------------------------------
  function update(dt) {
    state.t += dt;
    if (state.toastTimer > 0) state.toastTimer -= dt;
    updateAmbient(dt);
    updateParticles(dt);
    if (state.frozen) return;

    if (state.mode === "charging") {
      state.power += state.powerDir * dt * 0.85;
      if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
    } else if (state.mode === "casting") {
      state.castAnim += dt / 0.62;
      if (state.castAnim >= 1) landCast();
    } else if (state.mode === "waiting") {
      state.waitTimer += dt;
      for (var i = 0; i < state.nibbles.length; i++) {
        if (state.nibbles[i] > 0 && state.waitTimer >= state.nibbles[i]) {
          state.nibbles[i] = -1;
          ripple(state.bobber.x, 1);
          SC.audio.nibble();
        }
      }
      if (state.waitTimer >= state.waitTotal) startBite();
    } else if (state.mode === "bite") {
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) miss("Too slow — it spat the hook!", "escape");
    } else if (state.mode === "reeling") {
      updateReel(dt);
    } else if (state.mode === "miss") {
      state.missTimer -= dt;
      if (state.missTimer <= 0) state.mode = "idle";
    }
  }

  function updateReel(dt) {
    var r = state.reel, sp = r.species;
    var rod = SC.RODS[state.rodIdx];
    var pull = (0.72 + sp.rarity * 0.2) * [1, 1.15, 1.35][state.spotIdx];
    var gain = { pause: 14, swim: 24, warn: 20, dash: 62, dive: 42, jump: 30 }[r.move];
    var speed = { pause: 4.2, swim: 2.6, warn: 1.6, dash: -0.6, dive: 0.8, jump: 0 }[r.move];
    var drift = { pause: 0.2, swim: 1.1, warn: 1.2, dash: 3.0, dive: 1.6, jump: 0.5 }[r.move];

    if (state.holding) {
      r.tension += gain * pull * rod.strain * dt;
      var sweet = r.tension >= 30 && r.tension <= 72 ? 1.35 : 1;
      r.distance -= speed * rod.reel * sweet * dt;
      r.tickTimer -= dt;
      if (r.tickTimer <= 0) { SC.audio.reelTick(); r.tickTimer = 0.09; }
    } else {
      r.tension -= 38 * dt;
      r.distance += drift * pull * dt;
    }
    r.tension = Math.max(0, Math.min(104, r.tension));

    r.moveTimer -= dt;
    if (r.move === "jump") r.jumpT += dt / 0.85;
    if (r.moveTimer <= 0) {
      if (r.move === "warn") beginMove(r.nextMove);
      else if (r.move === "jump") {
        splash(r.fishX, L.horizon + 2, 30, 1.2);
        SC.audio.plop();
        r.move = "pause"; r.moveTimer = 1.2; // stunned after the leap: reel!
      } else chooseMove();
    }

    if (r.tension >= 100) {
      r.overTimer += dt;
      if (r.overTimer > 0.25) { miss("LINE SNAPPED! Ease off when it lunges.", "snap"); return; }
    } else r.overTimer = 0;
    if (r.tension <= 2) {
      r.slackTimer += dt;
      if (r.slackTimer > 1.8) { miss("Too much slack — it shook the hook!", "escape"); return; }
    } else r.slackTimer = 0;
    if (r.distance > r.startDistance + 12) { miss("It ran out all the line!", "escape"); return; }
    if (r.distance <= 0) { finishCatch(); return; }

    // Fish position follows the distance still to win back.
    var frac = Math.max(0, Math.min(1, r.distance / r.startDistance));
    var targetX = 500 + frac * (state.bobber.x - 500);
    var targetY = { pause: 430, swim: 500, warn: 480, dash: 520, dive: 630, jump: 470 }[r.move];
    r.fishX += (targetX - r.fishX) * Math.min(1, dt * 3.2);
    if (r.move === "jump") {
      var jt = Math.min(1, r.jumpT);
      r.fishY = L.horizon + 10 - Math.sin(jt * Math.PI) * 150;
    } else {
      r.fishY += (targetY - r.fishY) * Math.min(1, dt * 2.6);
    }
  }

  function updateAmbient(dt) {
    for (var i = 0; i < state.ambient.length; i++) {
      var f = state.ambient[i];
      f.x += f.dir * f.speed * dt;
      if (f.x > 1330) { f.x = 1330; f.dir = -1; }
      if (f.x < 460) { f.x = 460; f.dir = 1; }
    }
    for (var b = 0; b < state.bubbles.length; b++) {
      var bub = state.bubbles[b];
      bub.y -= bub.v * dt;
      if (bub.y < L.horizon + 14) { bub.y = rand(640, 770); bub.x = rand(470, 1270); }
    }
  }

  function ripple(x, n) {
    for (var i = 0; i < n; i++) state.ripples.push({ x: x, r: 8 + i * 14, a: 0.85 });
  }
  function splash(x, y, n, power) {
    for (var i = 0; i < n; i++) {
      state.droplets.push({
        x: x + rand(-16, 16), y: y,
        vx: rand(-130, 130) * power, vy: rand(-300, -110) * power, r: rand(2.5, 6),
      });
    }
  }
  function updateParticles(dt) {
    state.ripples = state.ripples.filter(function (r) {
      r.r += dt * 46; r.a -= dt * 0.55; return r.a > 0;
    });
    state.droplets = state.droplets.filter(function (d) {
      d.vy += 760 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      return d.y < L.horizon + 26;
    });
  }

  // ---- drawing ----------------------------------------------------------
  function rodGeometry() {
    var grip = { x: L.fisherX + 60, y: L.pierY - 103 };
    var angle = -0.72, bend = 0.04;
    if (state.mode === "charging") { angle = -0.72 - state.power * 0.5; bend = 0.1 + state.power * 0.12; }
    if (state.mode === "casting") angle = -1.15 + state.castAnim * 0.85;
    if (state.mode === "reeling") {
      angle = -0.62;
      bend = 0.08 + (state.reel.tension / 100) * 0.42;
    }
    if (state.mode === "bite") bend = 0.3;
    var len = 268;
    var tip = { x: grip.x + Math.cos(angle) * len, y: grip.y + Math.sin(angle) * len + bend * 130 };
    var ctrl = {
      x: grip.x + Math.cos(angle) * len * 0.55,
      y: grip.y + Math.sin(angle) * len * 0.55 + bend * 34,
    };
    return { grip: grip, ctrl: ctrl, tip: tip };
  }

  function drawRodAndLine() {
    var rod = rodGeometry();
    ctx.strokeStyle = "#7a4a26";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(rod.grip.x - 26, rod.grip.y + 16);
    ctx.quadraticCurveTo(rod.ctrl.x, rod.ctrl.y, rod.tip.x, rod.tip.y);
    ctx.stroke();
    ctx.strokeStyle = "#a9743f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rod.grip.x - 26, rod.grip.y + 14);
    ctx.quadraticCurveTo(rod.ctrl.x, rod.ctrl.y - 2, rod.tip.x, rod.tip.y);
    ctx.stroke();
    // Reel drum at the grip.
    ctx.fillStyle = "#264653";
    ctx.beginPath(); ctx.arc(rod.grip.x + 4, rod.grip.y + 18, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(rod.grip.x + 4, rod.grip.y + 18, 6, 0, Math.PI * 2); ctx.fill();

    var target = lineTarget();
    if (!target) return;
    var sag = state.mode === "reeling"
      ? Math.max(0, 46 - state.reel.tension * 0.45)
      : state.mode === "waiting" || state.mode === "bite" ? 26 : 8;
    ctx.strokeStyle = state.mode === "reeling" && state.reel.tension > 72
      ? "rgba(255,214,64,0.98)" : "rgba(255,255,255,0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rod.tip.x, rod.tip.y);
    ctx.quadraticCurveTo((rod.tip.x + target.x) / 2, (rod.tip.y + target.y) / 2 + sag,
      target.x, target.y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(9,72,110,0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rod.tip.x, rod.tip.y + 2);
    ctx.quadraticCurveTo((rod.tip.x + target.x) / 2, (rod.tip.y + target.y) / 2 + sag + 2,
      target.x, target.y + 2);
    ctx.stroke();
  }

  function lineTarget() {
    if (state.mode === "casting") {
      var rod = rodGeometry();
      var k = state.castAnim;
      return {
        x: rod.tip.x + (state.bobber.tx - rod.tip.x) * k,
        y: rod.tip.y + (L.horizon + 6 - rod.tip.y) * k - Math.sin(k * Math.PI) * 130,
      };
    }
    if (state.mode === "waiting" || state.mode === "bite") {
      return { x: state.bobber.x, y: bobberY() };
    }
    if (state.mode === "reeling") {
      var r = state.reel;
      var dir = r.move === "dash" ? 1 : -1;
      return { x: r.fishX + dir * r.species.len * fishSize() * 0.48, y: r.fishY };
    }
    return null;
  }

  function bobberY() {
    var dip = 0;
    if (state.mode === "waiting") {
      for (var i = 0; i < state.nibbles.length; i++) {
        if (state.nibbles[i] === -1) dip = 5;
      }
      dip *= Math.max(0, 1 - (state.waitTimer % 1));
    }
    if (state.mode === "bite") dip = 16;
    return L.horizon + 4 + Math.sin(state.t * 2.6) * 3 + dip;
  }

  function fishSize() {
    return 104 + state.reel.species.rarity * 20;
  }

  function drawBobberAndHook() {
    if (state.mode !== "waiting" && state.mode !== "bite" && state.mode !== "casting") return;
    var p = lineTarget();
    // Hook and bait under the surface while waiting.
    if (state.mode !== "casting") {
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y + 8); ctx.lineTo(p.x, p.y + 62); ctx.stroke();
      ctx.fillStyle = "#ff9f1c";
      ctx.beginPath(); ctx.arc(p.x, p.y + 68, 7, 0, Math.PI * 2); ctx.fill();
      // The interested fish circling the bait.
      var sp = state.hooked.species;
      var orbit = state.t * 1.4;
      var fx = p.x + Math.cos(orbit) * 92;
      var fy = p.y + 96 + Math.sin(orbit * 1.7) * 22;
      SC.drawFish(ctx, sp, fx, fy, 92, Math.cos(orbit) > 0 ? -1 : 1, state.t * 7, 0.96);
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ef476f";
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(9,48,72,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ef476f";
    ctx.fillRect(p.x - 2, p.y - 26, 4, 15);
  }

  function drawHookedFish() {
    if (state.mode !== "reeling") return;
    var r = state.reel;
    var dir = r.move === "dash" ? 1 : -1;
    ctx.save();
    ctx.translate(r.fishX, r.fishY);
    var tilt = r.move === "jump" ? -0.5 + r.jumpT * 1.0
      : r.move === "dive" ? 0.55 : Math.sin(state.t * 5) * 0.08;
    ctx.rotate(dir === 1 ? tilt : -tilt);
    ctx.translate(-r.fishX, -r.fishY);
    SC.drawFish(ctx, r.species, r.fishX, r.fishY, fishSize(), dir, state.t * 11, 1);
    ctx.restore();
    if (r.move === "warn") {
      SC.text(ctx, r.nextMove === "dash" ? "IT IS GOING TO LUNGE!"
        : r.nextMove === "dive" ? "IT IS GOING TO DIVE!" : "IT IS GOING TO LEAP!",
        r.fishX, Math.max(120, r.fishY - 120), 30, "#ffe45e");
    }
  }

  function drawParticles() {
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    for (var i = 0; i < state.ripples.length; i++) {
      var r = state.ripples[i];
      ctx.globalAlpha = Math.max(0, r.a);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x, L.horizon + 8, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (var d = 0; d < state.droplets.length; d++) {
      var drop = state.droplets[d];
      ctx.beginPath(); ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function draw() {
    state.buttons = [];
    SC.drawScene(ctx, spot(), state.t, state.ambient, state.bubbles);
    drawParticles();
    drawRodAndLine();
    drawBobberAndHook();
    drawHookedFish();

    if (state.mode === "title") {
      SC.drawTitle(ctx, state, state.t);
    } else {
      SC.drawTopBar(ctx, state);
      if (state.mode !== "reeling") SC.drawSpotTag(ctx, state);
    }
    if (state.mode === "idle") {
      SC.drawPrompt(ctx, "Hold to charge your cast",
        state.phaseIdx === 2 ? "Golden afternoon: rare fish rise!" :
        "Shallow, mid or deep — where are they today?", 118);
      SC.button(ctx, state, 1010, 740, 254, 46, "LOG & SHOP (L)", "shop", "#118ab2", 22);
    }
    if (state.mode === "charging") SC.drawPower(ctx, state.power);
    if (state.mode === "waiting") {
      SC.drawPrompt(ctx, "Wait for the !", "Nibbles are fakes. Striking early scares it off.", 118);
    }
    if (state.mode === "bite") {
      SC.drawBiteMark(ctx, state.bobber.x, L.horizon - 92, state.t);
      SC.drawPrompt(ctx, "STRIKE!", "Click or press Space — now!", 118);
    }
    if (state.mode === "reeling") {
      SC.drawHaulStrip(ctx, state);
      SC.drawTension(ctx, state);
    }
    if (state.mode === "catch") SC.drawCatch(ctx, state, state.t);
    if (state.mode === "shop") SC.drawLogShop(ctx, state);
    if (state.mode === "miss") {
      SC.panel(ctx, 340, 250, 600, 130);
      SC.text(ctx, state.missText, 640, 315, 34, "#d62828");
    }
    if (state.toastTimer > 0 && state.toast) {
      SC.roundRect(ctx, 340, 78, 600, 48, 24);
      ctx.fillStyle = "rgba(9,66,96,0.85)";
      ctx.fill();
      SC.text(ctx, state.toast, 640, 103, 22, "#ffffff");
    }
  }

  // ---- input ------------------------------------------------------------
  function press() {
    SC.audio.unlock();
    if (state.frozen) return;
    if (state.mode === "title") { state.mode = "idle"; SC.audio.click(); }
    else if (state.mode === "idle") {
      state.mode = "charging"; state.power = 0; state.powerDir = 1; state.holding = true;
    } else if (state.mode === "waiting") {
      miss("You struck at a nibble — scared it off!", "escape");
    } else if (state.mode === "bite") {
      hookFish(); state.holding = true;
    } else if (state.mode === "reeling") {
      state.holding = true;
    } else if (state.mode === "catch") {
      state.mode = "idle";
    }
  }
  function release() {
    if (state.mode === "charging") { state.holding = false; startCast(); }
    else state.holding = false;
  }

  function doAction(action) {
    SC.audio.unlock();
    if (action === "start") { state.mode = "idle"; SC.audio.click(); }
    else if (action === "shop") { state.mode = "shop"; SC.audio.click(); }
    else if (action === "closeShop" || action === "keep") { state.mode = "idle"; SC.audio.click(); }
    else if (action === "sell") {
      if (!state.haul.length) return;
      var worth = state.haul.reduce(function (a, f) { return a + f.value; }, 0);
      state.coins += worth;
      state.haul = [];
      SC.audio.coin();
      toast("Sold the haul for " + worth + " coins!");
    } else if (action === "buyRod") {
      var rod = SC.RODS[state.rodIdx + 1];
      if (!rod) return;
      if (state.coins < rod.cost) { toast("Need " + rod.cost + " coins for the " + rod.name); return; }
      state.coins -= rod.cost; state.rodIdx++;
      SC.audio.coin(); toast(rod.name + " equipped!");
    } else if (action === "buyBait") {
      var bait = SC.BAITS[state.baitIdx + 1];
      if (!bait) return;
      if (state.coins < bait.cost) { toast("Need " + bait.cost + " coins for " + bait.name); return; }
      state.coins -= bait.cost; state.baitIdx++;
      state.ownedBaits.push(state.baitIdx);
      SC.audio.coin(); toast(bait.name + " on the hook!");
    } else if (action.indexOf("spot") === 0) {
      chooseSpot(parseInt(action.slice(4), 10));
    }
  }

  function chooseSpot(idx) {
    var target = SC.SPOTS[idx];
    if (state.unlockedSpots.indexOf(target.id) < 0) {
      if (state.coins < target.unlock) {
        toast(target.name + " unlocks for " + target.unlock + " coins");
        return;
      }
      state.coins -= target.unlock;
      state.unlockedSpots.push(target.id);
      SC.audio.coin();
    }
    state.spotIdx = idx;
    spawnAmbient();
    toast(target.name + " — " + target.blurb);
  }

  function canvasPos(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (L.W / rect.width),
      y: (ev.clientY - rect.top) * (L.H / rect.height),
    };
  }
  canvas.addEventListener("pointerdown", function (ev) {
    var p = canvasPos(ev);
    for (var i = 0; i < state.buttons.length; i++) {
      var b = state.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        doAction(b.action);
        return;
      }
    }
    press();
  });
  window.addEventListener("pointerup", release);
  window.addEventListener("keydown", function (ev) {
    if (ev.repeat) return;
    if (ev.code === "Space") { ev.preventDefault(); press(); }
    else if (ev.key === "1" || ev.key === "2" || ev.key === "3") {
      if (state.mode === "idle" || state.mode === "shop") chooseSpot(parseInt(ev.key, 10) - 1);
    } else if (ev.key === "b" || ev.key === "B") {
      var owned = state.ownedBaits;
      var next = owned[(owned.indexOf(state.baitIdx) + 1) % owned.length];
      state.baitIdx = next;
      toast("Bait: " + SC.BAITS[next].name);
    } else if (ev.key === "l" || ev.key === "L") {
      if (state.mode === "idle" || state.mode === "catch") state.mode = "shop";
      else if (state.mode === "shop") state.mode = "idle";
    } else if (ev.key === "Escape" && state.mode === "shop") state.mode = "idle";
  });
  window.addEventListener("keyup", function (ev) {
    if (ev.code === "Space") release();
  });

  function fitCanvas() {
    var scale = Math.min(window.innerWidth / L.W, window.innerHeight / L.H);
    canvas.style.width = Math.floor(L.W * scale) + "px";
    canvas.style.height = Math.floor(L.H * scale) + "px";
  }
  window.addEventListener("resize", fitCanvas);
  fitCanvas();

  // ---- screenshot staging (#shot=cover|title|wait|catch) ----------------
  function seedHaul() {
    var ids = ["sardine", "perch", "damsel", "parrot", "mahi", "goby"];
    var kgs = [0.32, 0.94, 0.41, 1.38, 4.62, 0.28];
    state.haul = ids.map(function (id, i) {
      var sp = SC.SPECIES.filter(function (s) { return s.id === id; })[0];
      var norm = (kgs[i] - sp.kg[0]) / (sp.kg[1] - sp.kg[0]);
      return { species: sp, kg: kgs[i], value: Math.round(sp.coins * (0.7 + 0.6 * norm)), norm: norm };
    });
    state.dex = {};
    state.haul.forEach(function (f) {
      state.dex[f.species.id] = { count: 2, best: f.kg };
    });
    state.coins = 185;
  }
  function stageShot(name) {
    state.frozen = true;
    spawnAmbient();
    if (name === "title") {
      state.mode = "title";
    } else if (name === "wait") {
      seedHaul();
      state.mode = "waiting";
      state.bobber.x = 838; state.bobber.tx = 838;
      state.hooked = rollCatch(SC.SPECIES[4]);
      state.waitTimer = 1.6; state.waitTotal = 3.4; state.nibbles = [-1, 2.6];
      ripple(838, 3);
    } else if (name === "catch") {
      seedHaul();
      var sp = SC.SPECIES.filter(function (s) { return s.id === "sailfish"; })[0];
      var c = { species: sp, kg: 17.84, value: 154, norm: 0.62, isNew: true, isRecord: false };
      state.haul.push(c);
      state.dex[sp.id] = { count: 1, best: c.kg };
      state.lastCatch = c;
      state.mode = "catch";
    } else { // cover: mid-fight, fish leaping on the line, haul log visible
      seedHaul();
      state.phaseIdx = 2; state.phaseName = PHASES[2];
      var mahi = SC.SPECIES.filter(function (s) { return s.id === "mahi"; })[0];
      state.hooked = { species: mahi, kg: 5.9, value: 52, norm: 0.78 };
      state.bobber.x = 980;
      state.reel = {
        species: mahi, distance: 6.4, startDistance: 18, tension: 58,
        move: "jump", nextMove: null, moveTimer: 0.4, overTimer: 0, slackTimer: 0,
        fishX: 790, fishY: L.horizon - 118, jumpT: 0.42, tickTimer: 0,
      };
      state.mode = "reeling";
      splash(790, L.horizon + 2, 36, 1.35);
      ripple(790, 4);
    }
  }

  spawnAmbient();
  var shotMatch = /shot=(\w+)/.exec(window.location.hash || "");
  if (shotMatch) stageShot(shotMatch[1]);

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
