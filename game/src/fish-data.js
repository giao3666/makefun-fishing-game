// Sunny Cove data tables: species, fishing spots, gear.
// Every species carries its own palette and body plan so the procedural
// fish painter can make each one read as itself at thumbnail size.
window.SC = window.SC || {};

SC.SPOTS = [
  { id: "pier", name: "Sunny Pier", unlock: 0,
    sky: ["#8fe3ff", "#d8f7ff"], sea: ["#2ec4c6", "#0e7fa8"], sand: "#f2ddae",
    blurb: "Warm shallows by the boardwalk. Friendly fish, easy casts." },
  { id: "reef", name: "Coral Reef", unlock: 120,
    sky: ["#7fdcff", "#e2fbff"], sea: ["#22c8b2", "#0a7d96"], sand: "#f6e3b8",
    blurb: "Bright coral gardens. Colourful fish hide between the fans." },
  { id: "deep", name: "Deep Drop", unlock: 320,
    sky: ["#a8e6ff", "#eefcff"], sea: ["#1fa8c9", "#0b5f8f"], sand: "#e8d9b0",
    blurb: "The shelf falls away. Big shadows cruise the blue edge." },
];

// rarity: 1 common .. 5 legendary. behavior drives the reeling duel:
// calm = steady, surger = telegraphed lunges, diver = drags the line down,
// weaver = zig-zags and shakes the hook loose if you hold through it.
SC.SPECIES = [
  { id: "sardine", name: "Sunny Sardine", rarity: 1, kg: [0.08, 0.4], coins: 4,
    spots: ["pier", "reef"], depth: "shallow", behavior: "calm",
    body: "#bfe8f2", belly: "#ffffff", fin: "#ffd166", pattern: "stripe",
    stripe: "#4fb3d9", len: 0.62, tall: 0.30, tail: "fork" },
  { id: "goby", name: "Bubble Goby", rarity: 1, kg: [0.1, 0.5], coins: 5,
    spots: ["pier"], depth: "shallow", behavior: "calm",
    body: "#f4a261", belly: "#ffe5c7", fin: "#e76f51", pattern: "spots",
    stripe: "#c7512f", len: 0.58, tall: 0.42, tail: "round" },
  { id: "perch", name: "Sand Perch", rarity: 1, kg: [0.3, 1.2], coins: 8,
    spots: ["pier", "reef"], depth: "mid", behavior: "calm",
    body: "#e9c46a", belly: "#fff3d6", fin: "#f4a261", pattern: "bands",
    stripe: "#b07d2b", len: 0.78, tall: 0.44, tail: "fork" },
  { id: "damsel", name: "Coral Damsel", rarity: 2, kg: [0.15, 0.6], coins: 14,
    spots: ["reef", "pier"], depth: "shallow", behavior: "weaver",
    body: "#4361ee", belly: "#b8c6ff", fin: "#ffd60a", pattern: "plain",
    stripe: "#2b3a9e", len: 0.6, tall: 0.5, tail: "round" },
  { id: "parrot", name: "Parrot Wrasse", rarity: 2, kg: [0.5, 2.0], coins: 20,
    spots: ["reef"], depth: "mid", behavior: "weaver",
    body: "#2ec4b6", belly: "#d8fff4", fin: "#ff70a6", pattern: "bands",
    stripe: "#118ab2", len: 0.9, tall: 0.46, tail: "round" },
  { id: "ribbon", name: "Ribbon Eel", rarity: 2, kg: [0.4, 1.6], coins: 24,
    spots: ["reef", "deep"], depth: "deep", behavior: "weaver",
    body: "#7b5ea7", belly: "#d9c8ff", fin: "#ffd166", pattern: "stripe",
    stripe: "#4a3577", len: 1.25, tall: 0.2, tail: "point" },
  { id: "mahi", name: "Golden Mahi", rarity: 3, kg: [2.0, 7.0], coins: 45,
    spots: ["pier", "deep"], depth: "mid", behavior: "surger",
    body: "#ffd60a", belly: "#fff8cc", fin: "#06d6a0", pattern: "spots",
    stripe: "#118ab2", len: 1.15, tall: 0.42, tail: "fork" },
  { id: "tuna", name: "Violet Tuna", rarity: 3, kg: [3.0, 11.0], coins: 60,
    spots: ["deep", "pier"], depth: "deep", behavior: "surger",
    body: "#5a4fcf", belly: "#e3e0ff", fin: "#ffd166", pattern: "stripe",
    stripe: "#2e2a72", len: 1.2, tall: 0.44, tail: "fork" },
  { id: "seahorse", name: "Crown Seahorse", rarity: 3, kg: [0.05, 0.2], coins: 55,
    spots: ["reef"], depth: "shallow", behavior: "calm",
    body: "#ff9f1c", belly: "#ffe8c2", fin: "#ffbf69", pattern: "bands",
    stripe: "#c46a00", len: 0.5, tall: 0.8, tail: "curl" },
  { id: "sailfish", name: "Rainbow Sailfish", rarity: 4, kg: [8.0, 24.0], coins: 130,
    spots: ["deep"], depth: "mid", behavior: "surger",
    body: "#4cc9f0", belly: "#e0fbff", fin: "#f72585", pattern: "stripe",
    stripe: "#7209b7", len: 1.45, tall: 0.4, tail: "fork", sail: true },
  { id: "marlin", name: "Crystal Marlin", rarity: 4, kg: [12.0, 36.0], coins: 180,
    spots: ["deep"], depth: "deep", behavior: "diver",
    body: "#90e0ef", belly: "#ffffff", fin: "#0077b6", pattern: "bands",
    stripe: "#023e8a", len: 1.55, tall: 0.38, tail: "fork", bill: true },
  { id: "sunscale", name: "Sunscale Leviathan", rarity: 5, kg: [20.0, 55.0], coins: 420,
    spots: ["deep", "reef"], depth: "deep", behavior: "diver",
    body: "#ffb703", belly: "#fff3c4", fin: "#fb8500", pattern: "spots",
    stripe: "#d62828", len: 1.7, tall: 0.52, tail: "round", crown: true },
];

SC.RODS = [
  { name: "Bamboo Rod", cost: 0, reel: 1.0, strain: 1.0 },
  { name: "Cedar Rod", cost: 90, reel: 1.25, strain: 0.8 },
  { name: "Carbon Rod", cost: 260, reel: 1.55, strain: 0.62 },
  { name: "Sunline Rod", cost: 600, reel: 1.9, strain: 0.45 },
];

SC.BAITS = [
  { name: "Bread Crumb", cost: 0, rareBoost: 0, blurb: "The pier classic." },
  { name: "Pink Shrimp", cost: 70, rareBoost: 1.2, blurb: "Reef fish cannot resist." },
  { name: "Glow Lure", cost: 220, rareBoost: 2.6, blurb: "Calls up the deep ones." },
];

SC.rarityName = function (r) {
  return ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"][r] || "";
};
SC.rarityColor = function (r) {
  return ["", "#5b8c5a", "#1d7874", "#4361ee", "#9d4edd", "#e85d04"][r] || "#333";
};
