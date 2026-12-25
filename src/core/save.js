// Versioned localStorage save system for Ashfall: Reign of Demons
const SAVE_KEY = "ashfall_reign_of_demons_save_v1";
const SAVE_VERSION = 1;

function createDefaultSave() {
  return {
    version: SAVE_VERSION,
    highestUnlockedLevel: 1,
    completedLevels: [],
    swordLevel: 1,
    swordEnhance: 0,
    souls: 0,
    upgrades: {
      health: 0,
      stamina: 0,
      defense: 0,
      crit: 0,
      regen: 0,
      magic: 0,
      dodge: 0,
    },
    unlockedAbilities: ["frost"],
    equippedAbility: "frost",
    bestTimes: {},
    settings: {
      quality: 1,
      sound: true,
      cameraShake: true,
      sensitivity: 1.0,
    },
    campaignCompleted: false,
    ngPlus: 0,
    cosmeticAura: "none",
  };
}

function validateSave(raw) {
  const def = createDefaultSave();
  if (!raw || typeof raw !== "object") return def;

  const clampInt = (v, min, max, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(n)));
  };

  const out = createDefaultSave();
  out.highestUnlockedLevel = clampInt(raw.highestUnlockedLevel, 1, 10, 1);
  out.swordLevel = clampInt(raw.swordLevel, 1, 10, 1);
  out.swordEnhance = clampInt(raw.swordEnhance, 0, 50, 0);
  out.souls = clampInt(raw.souls, 0, 99999999, 0);
  out.campaignCompleted = Boolean(raw.campaignCompleted);
  out.ngPlus = clampInt(raw.ngPlus, 0, 99, 0);
  out.cosmeticAura = ["none", "ember", "void", "celestial"].includes(raw.cosmeticAura)
    ? raw.cosmeticAura
    : "none";

  if (Array.isArray(raw.completedLevels)) {
    out.completedLevels = [
      ...new Set(
        raw.completedLevels
          .map((x) => clampInt(x, 1, 10, 0))
          .filter((x) => x >= 1 && x <= 10),
      ),
    ].sort((a, b) => a - b);
  }

  if (raw.upgrades && typeof raw.upgrades === "object") {
    for (const k of Object.keys(out.upgrades)) {
      out.upgrades[k] = clampInt(raw.upgrades[k], 0, 10, 0);
    }
  }

  const validAbilities = [
    "frost",
    "double_slash",
    "enhanced_frost",
    "lightning_strike",
    "fire_explosion",
    "shadow_dash",
    "soul_siphon",
    "celestial_wave",
    "meteor_strike",
    "divine_ascension",
  ];
  const abilitySet = new Set(["frost"]);
  if (Array.isArray(raw.unlockedAbilities)) {
    for (const a of raw.unlockedAbilities) {
      if (validAbilities.includes(a)) abilitySet.add(a);
    }
  }
  // Ensure abilities up to current swordLevel are unlocked
  for (let i = 0; i < out.swordLevel; i++) {
    if (validAbilities[i]) abilitySet.add(validAbilities[i]);
  }
  out.unlockedAbilities = [...abilitySet];
  out.equippedAbility = out.unlockedAbilities.includes(raw.equippedAbility)
    ? raw.equippedAbility
    : out.unlockedAbilities[out.unlockedAbilities.length - 1] || "frost";

  if (raw.bestTimes && typeof raw.bestTimes === "object") {
    for (const [lvl, t] of Object.entries(raw.bestTimes)) {
      const l = clampInt(lvl, 1, 10, 0);
      const sec = Number(t);
      if (l >= 1 && Number.isFinite(sec) && sec > 0 && sec < 86400) {
        out.bestTimes[l] = Math.round(sec * 100) / 100;
      }
    }
  }

  if (raw.settings && typeof raw.settings === "object") {
    out.settings.quality = clampInt(raw.settings.quality, 0, 2, 1);
    out.settings.sound = raw.settings.sound !== false;
    out.settings.cameraShake = raw.settings.cameraShake !== false;
    const sens = Number(raw.settings.sensitivity);
    out.settings.sensitivity =
      Number.isFinite(sens) && sens >= 0.3 && sens <= 2.5 ? sens : 1.0;
  }

  return out;
}

let saveData = loadGame();

function hasSavedProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return !!(
      parsed &&
      (parsed.highestUnlockedLevel > 1 ||
        parsed.swordLevel > 1 ||
        parsed.souls > 0 ||
        (parsed.completedLevels && parsed.completedLevels.length > 0) ||
        parsed.ngPlus > 0)
    );
  } catch {
    return false;
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    return validateSave(JSON.parse(raw));
  } catch {
    return createDefaultSave();
  }
}

function saveGame() {
  try {
    saveData.version = SAVE_VERSION;
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    return true;
  } catch {
    return false;
  }
}

function resetSaveData() {
  const prevSettings = { ...saveData.settings };
  saveData = createDefaultSave();
  saveData.settings = prevSettings;
  saveGame();
  return saveData;
}
