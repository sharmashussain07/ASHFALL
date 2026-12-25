// Character Upgrades & Player Stat Calculation
const UPGRADE_DEFS = [
  {
    key: "health",
    name: "VITALITY",
    desc: "Increases maximum health by +15 per rank.",
    maxRank: 10,
    baseCost: 75,
    costScale: 1.32,
    getValue: (rank) => 100 + rank * 15,
    format: (v) => `${v} HP`,
  },
  {
    key: "stamina",
    name: "ENDURANCE",
    desc: "Increases maximum stamina by +10 per rank.",
    maxRank: 10,
    baseCost: 70,
    costScale: 1.3,
    getValue: (rank) => 100 + rank * 10,
    format: (v) => `${v} ST`,
  },
  {
    key: "defense",
    name: "IRON WARD",
    desc: "Reduces incoming demon damage by 3% per rank.",
    maxRank: 10,
    baseCost: 85,
    costScale: 1.35,
    getValue: (rank) => rank * 3,
    format: (v) => `${v}%`,
  },
  {
    key: "crit",
    name: "LETHALITY",
    desc: "Increases critical strike chance (+2.5% per rank, 1.55x damage).",
    maxRank: 10,
    baseCost: 80,
    costScale: 1.34,
    getValue: (rank) => 5 + rank * 2.5,
    format: (v) => `${v.toFixed(1).replace(/\.0$/, "")}%`,
  },
  {
    key: "regen",
    name: "BREATH OF ASH",
    desc: "Increases stamina regeneration speed progressively.",
    maxRank: 10,
    baseCost: 65,
    costScale: 1.28,
    getValue: (rank) => Math.round(33 * (1 + rank * 0.1)),
    format: (v) => `${v}/s`,
  },
  {
    key: "magic",
    name: "ARCANE POWER",
    desc: "Increases special & ultimate ability damage by 12% per rank.",
    maxRank: 10,
    baseCost: 85,
    costScale: 1.35,
    getValue: (rank) => 100 + rank * 12,
    format: (v) => `${v}%`,
  },
  {
    key: "dodge",
    name: "SHADOWSTEP",
    desc: "Reduces dodge roll stamina cost and extends invulnerability.",
    maxRank: 10,
    baseCost: 70,
    costScale: 1.3,
    getValue: (rank) => +(15 - rank * 0.7).toFixed(1),
    format: (v) => `${v} ST`,
  },
];

function getUpgradeCost(def, currentRank) {
  if (currentRank >= def.maxRank) return Infinity;
  return Math.round((def.baseCost * Math.pow(def.costScale, currentRank)) / 5) * 5;
}

function purchaseCharacterUpgrade(key) {
  const def = UPGRADE_DEFS.find((d) => d.key === key);
  if (!def) return { ok: false, reason: "Invalid upgrade" };
  const rank = saveData.upgrades[key] || 0;
  if (rank >= def.maxRank) return { ok: false, reason: "Maximum rank reached" };
  const cost = getUpgradeCost(def, rank);
  if (saveData.souls < cost) return { ok: false, reason: "Insufficient Demon Souls" };

  saveData.souls -= cost;
  saveData.upgrades[key] = rank + 1;
  saveGame();
  return { ok: true, newRank: rank + 1, cost };
}

function getPlayerStats() {
  const u = saveData.upgrades;
  return {
    maxHP: 100 + u.health * 15,
    maxStamina: 100 + u.stamina * 10,
    defensePct: Math.min(30, u.defense * 3),
    critChance: Math.min(30, 5 + u.crit * 2.5) / 100,
    staminaRegen: 33 * (1 + u.regen * 0.1),
    magicMult: 1 + u.magic * 0.12,
    dodgeCost: Math.max(8, 15 - u.dodge * 0.7),
    dodgeInvuln: 0.45 + u.dodge * 0.012,
  };
}
