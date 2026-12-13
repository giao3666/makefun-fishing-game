// Tiny WebAudio synth: every sound is made from oscillators and noise,
// so the game ships with zero audio files and works fully offline.
window.SC = window.SC || {};

SC.audio = (function () {
  var ctx = null;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function splash(vol) {
    var ac = ensure(); if (!ac) return;
    var dur = 0.28, buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    var src = ac.createBufferSource(); src.buffer = buf;
    var filter = ac.createBiquadFilter(); filter.type = "lowpass";
    filter.frequency.value = 900;
    var gain = ac.createGain(); gain.gain.value = vol || 0.2;
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    src.start();
  }
  return {
    unlock: ensure,
    cast: function () { tone(500, 0.35, "sine", 0.08, 1100); },
    plop: function () { splash(0.22); tone(320, 0.18, "sine", 0.12, 140); },
    nibble: function () { tone(880, 0.09, "triangle", 0.1); },
    bite: function () { tone(1320, 0.16, "square", 0.1); tone(1760, 0.22, "square", 0.1, null, 0.12); splash(0.3); },
    hook: function () { tone(700, 0.2, "triangle", 0.16, 1200); },
    reelTick: function () { tone(1500, 0.04, "square", 0.03); },
    surge: function () { tone(220, 0.4, "sawtooth", 0.07, 440); },
    snap: function () { tone(1800, 0.3, "sawtooth", 0.14, 200); },
    escape: function () { tone(600, 0.4, "sine", 0.12, 240); splash(0.18); },
    catchJingle: function (rarity) {
      var base = [523, 659, 784, 1047];
      for (var i = 0; i < base.length; i++) tone(base[i], 0.32, "triangle", 0.16, null, i * 0.11);
      if (rarity >= 4) { tone(1319, 0.5, "triangle", 0.16, null, 0.48); tone(1568, 0.6, "triangle", 0.14, null, 0.62); }
    },
    coin: function () { tone(1568, 0.12, "square", 0.08); tone(2093, 0.2, "square", 0.08, null, 0.09); },
    click: function () { tone(950, 0.06, "triangle", 0.08); },
  };
})();
