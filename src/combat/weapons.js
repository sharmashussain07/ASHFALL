// Sword Evolution Definitions, 3D Geometry Builder, and Player Weapon Swapper
const SWORDS = [
  {
    level: 1,
    name: "Ash Blade",
    damage: 19,
    cost: 0,
    abilityId: "frost",
    abilityName: "Frost Surge",
    appearance: "Silver steel with blue magical edge",
    bladeColor: 0xc8d8ee,
    guardColor: 0xd98a39,
    handleColor: 0x331918,
    energyHex: 0x7ae2ff,
    energyVec: [0.29, 1.8, 4.0],
    trailVec: [0.29, 1.8, 4.0],
    impactColor: [0.29, 1.8, 4.0],
    emissiveIntensity: 0.55,
    style: "classic",
  },
  {
    level: 2,
    name: "Steel Fang",
    damage: 25,
    cost: 100,
    abilityId: "double_slash",
    abilityName: "Double Slash",
    appearance: "Serrated twin-fang steel with amber edge",
    bladeColor: 0xdfe7f2,
    guardColor: 0xb87333,
    handleColor: 0x261414,
    energyHex: 0xffb347,
    energyVec: [3.2, 1.5, 0.3],
    trailVec: [3.0, 1.4, 0.25],
    impactColor: [3.5, 1.8, 0.35],
    emissiveIntensity: 0.7,
    style: "fang",
  },
  {
    level: 3,
    name: "Frost Blade",
    damage: 32,
    cost: 200,
    abilityId: "enhanced_frost",
    abilityName: "Enhanced Frost",
    appearance: "Crystalline glacial edge with cryo runes",
    bladeColor: 0x9be7ff,
    guardColor: 0x62a8d1,
    handleColor: 0x162436,
    energyHex: 0x4de6ff,
    energyVec: [0.35, 2.2, 4.6],
    trailVec: [0.35, 2.2, 4.6],
    impactColor: [0.4, 2.4, 4.8],
    emissiveIntensity: 0.9,
    style: "frost",
  },
  {
    level: 4,
    name: "Thunder Edge",
    damage: 42,
    cost: 350,
    abilityId: "lightning_strike",
    abilityName: "Lightning Strike",
    appearance: "Storm-forged forked blade crackling with arcs",
    bladeColor: 0x6f7c99,
    guardColor: 0xf4c842,
    handleColor: 0x1e1d2e,
    energyHex: 0xffe64d,
    energyVec: [4.2, 3.6, 0.55],
    trailVec: [4.0, 3.4, 0.5],
    impactColor: [4.5, 4.0, 0.7],
    emissiveIntensity: 1.05,
    style: "thunder",
  },
  {
    level: 5,
    name: "Dragon Slayer",
    damage: 55,
    cost: 500,
    abilityId: "fire_explosion",
    abilityName: "Fire Explosion",
    appearance: "Obsidian-core greatsword wreathed in dragonfire",
    bladeColor: 0x2d2329,
    guardColor: 0xd96b27,
    handleColor: 0x3b120e,
    energyHex: 0xff5a1f,
    energyVec: [4.4, 0.9, 0.12],
    trailVec: [4.2, 0.8, 0.1],
    impactColor: [4.6, 1.1, 0.15],
    emissiveIntensity: 1.2,
    style: "dragon",
  },
  {
    level: 6,
    name: "Shadow Fang",
    damage: 70,
    cost: 750,
    abilityId: "shadow_dash",
    abilityName: "Shadow Dash",
    appearance: "Void-forged crescent blade pulsing with dark abyss",
    bladeColor: 0x1a1326,
    guardColor: 0x7c4dff,
    handleColor: 0x0d0914,
    energyHex: 0xb366ff,
    energyVec: [2.3, 0.45, 4.5],
    trailVec: [2.2, 0.4, 4.2],
    impactColor: [2.6, 0.6, 4.8],
    emissiveIntensity: 1.3,
    style: "shadow",
  },
  {
    level: 7,
    name: "Soul Reaper",
    damage: 88,
    cost: 1100,
    abilityId: "soul_siphon",
    abilityName: "Soul Siphon",
    appearance: "Wraith-steel reaper edge etched with emerald soul runes",
    bladeColor: 0x1e2c2a,
    guardColor: 0x38d996,
    handleColor: 0x121917,
    energyHex: 0x2effb2,
    energyVec: [0.4, 4.1, 2.2],
    trailVec: [0.4, 3.8, 2.0],
    impactColor: [0.5, 4.4, 2.5],
    emissiveIntensity: 1.4,
    style: "reaper",
  },
  {
    level: 8,
    name: "Celestial Blade",
    damage: 110,
    cost: 1500,
    abilityId: "celestial_wave",
    abilityName: "Celestial Wave",
    appearance: "Astral platinum-gold blade radiating starlight",
    bladeColor: 0xf0f4ff,
    guardColor: 0xffd166,
    handleColor: 0x1e294a,
    energyHex: 0x8cf0ff,
    energyVec: [1.6, 3.6, 4.8],
    trailVec: [1.5, 3.4, 4.6],
    impactColor: [2.0, 3.8, 5.0],
    emissiveIntensity: 1.55,
    style: "celestial",
  },
  {
    level: 9,
    name: "Divine Destroyer",
    damage: 135,
    cost: 2100,
    abilityId: "meteor_strike",
    abilityName: "Meteor Strike",
    appearance: "Solar-gold colossus blade crowned with sacred fire",
    bladeColor: 0xffdf8e,
    guardColor: 0xff8c24,
    handleColor: 0x3a1e10,
    energyHex: 0xffaa2b,
    energyVec: [4.8, 2.5, 0.45],
    trailVec: [4.6, 2.3, 0.4],
    impactColor: [5.0, 2.8, 0.6],
    emissiveIntensity: 1.75,
    style: "divine",
  },
  {
    level: 10,
    name: "God Slayer",
    damage: 165,
    cost: 3000,
    abilityId: "divine_ascension",
    abilityName: "Divine Transformation",
    appearance: "Mythic relic of pure golden-violet divinity",
    bladeColor: 0xffffff,
    guardColor: 0xffd700,
    handleColor: 0x220c33,
    energyHex: 0xffe885,
    energyVec: [4.8, 3.9, 1.9],
    trailVec: [4.8, 3.6, 1.8],
    impactColor: [5.0, 4.2, 2.4],
    emissiveIntensity: 2.0,
    style: "godslayer",
  },
];

function getSwordConfig(level = saveData.swordLevel, enhance = saveData.swordEnhance) {
  const idx = Math.max(0, Math.min(SWORDS.length - 1, (level || 1) - 1));
  const base = SWORDS[idx];
  const bonusDmg = enhance > 0 ? Math.round(base.damage * enhance * 0.08) : 0;
  return {
    ...base,
    damage: base.damage + bonusDmg,
    baseDamage: base.damage,
    enhance,
  };
}

function getNextSwordConfig() {
  if (saveData.swordLevel >= 10) return null;
  return SWORDS[saveData.swordLevel];
}

function getSwordEnhanceCost() {
  return 1800 + saveData.swordEnhance * 900;
}

function buildSwordMesh(level = 1, enhance = 0) {
  const cfg = getSwordConfig(level, enhance);
  const g = new T.Group();

  const bladeMat = new T.MeshStandardMaterial({
    color: cfg.bladeColor,
    metalness: level >= 5 ? 0.88 : 0.82,
    roughness: level >= 8 ? 0.16 : 0.24,
    flatShading: level === 3 || level === 5,
    emissive: new T.Color(cfg.energyHex),
    emissiveIntensity: level >= 6 ? 0.1 + enhance * 0.03 : 0.02,
  });

  const guardMat = new T.MeshStandardMaterial({
    color: cfg.guardColor,
    metalness: 0.82,
    roughness: 0.26,
  });

  const handleMat = new T.MeshStandardMaterial({
    color: cfg.handleColor,
    roughness: 0.72,
    metalness: 0.15,
  });

  const energyMat = new T.MeshBasicMaterial({
    color: cfg.energyHex,
  });

  // Handle + Grip Wraps + Pommel
  const width = 0.056 + level * 0.004;
  const lengthScale = 1 + (level - 1) * 0.032;

  shell(g, handleMat, [
    [-0.31, 0.031, 0.031],
    [0.16, 0.031, 0.031],
  ]);

  const wrapCount = 7 + Math.floor(level / 2);
  for (let i = 0; i < wrapCount; i++) {
    const ring = mesh(
      g,
      new T.TorusGeometry(0.034, 0.0055, 5, 12),
      guardMat,
      0,
      -0.24 + i * (0.36 / wrapCount),
      0,
    );
    ring.rotation.x = PI / 2;
  }

  // Pommel crystal / ornament
  mesh(
    g,
    level >= 7 ? new T.OctahedronGeometry(0.045, 0) : ball,
    level >= 4 ? energyMat : guardMat,
    0,
    -0.33,
    0,
    0.045,
    0.06,
    0.045,
  );

  // Guard design per tier
  for (let k of [-1, 1]) {
    if (cfg.style === "classic" || cfg.style === "fang") {
      river(
        [
          new V(0, 0.144, 0),
          new V(0.17 * k, 0.155, 0),
          new V((0.28 + level * 0.02) * k, 0.22, 0),
        ],
        0.026,
        guardMat,
        g,
      );
    } else if (cfg.style === "frost" || cfg.style === "thunder") {
      river(
        [
          new V(0, 0.14, 0),
          new V(0.18 * k, 0.19, 0),
          new V(0.32 * k, 0.12, 0),
          new V(0.39 * k, 0.27, 0),
        ],
        0.028,
        guardMat,
        g,
      );
      mesh(g, cone, energyMat, 0.24 * k, 0.21, 0, 0.025, 0.13, 0.025).rotation.z =
        -k * 0.65;
    } else if (cfg.style === "dragon" || cfg.style === "shadow" || cfg.style === "reaper") {
      river(
        [
          new V(0, 0.14, 0),
          new V(0.2 * k, 0.12, 0.03),
          new V(0.36 * k, 0.26, 0),
        ],
        0.032,
        guardMat,
        g,
      );
      mesh(g, spikeGeo, guardMat, 0.22 * k, 0.18, 0, 0.16, 0.19, 0.16).rotation.z =
        -k * 0.9;
    } else {
      // Celestial / Divine / God Slayer winged guard
      river(
        [
          new V(0, 0.14, 0),
          new V(0.22 * k, 0.17, 0),
          new V(0.42 * k, 0.34, 0),
        ],
        0.034,
        guardMat,
        g,
      );
      river(
        [
          new V(0.08 * k, 0.15, 0),
          new V(0.26 * k, 0.24, 0),
          new V(0.35 * k, 0.41, 0),
        ],
        0.018,
        energyMat,
        g,
      );
    }
  }

  // Guard core gem
  mesh(
    g,
    level >= 6 ? new T.OctahedronGeometry(0.065, 0) : coal,
    energyMat,
    0,
    0.155,
    0,
    0.065,
    0.085,
    0.065,
  );

  // Blade geometry
  const tipY = 1.77 * lengthScale;
  const midY = 1.44 * lengthScale;
  const swellY = 0.34 * lengthScale;

  if (cfg.style === "shadow" || cfg.style === "reaper") {
    // Curved sinister edge
    shell(
      g,
      bladeMat,
      [
        [0.14, width * 0.95, 0.036, 0],
        [swellY, width * 1.45, 0.048, 0.02],
        [midY * 0.72, width * 1.15, 0.038, 0.04],
        [midY, width * 0.85, 0.03, 0.01],
        [tipY, 0, 0, -0.04],
      ],
      4,
    );
  } else if (cfg.style === "divine" || cfg.style === "godslayer") {
    // Broad majestic rune-greatsword
    shell(
      g,
      bladeMat,
      [
        [0.14, width * 1.2, 0.042],
        [swellY, width * 1.55, 0.056],
        [midY * 0.85, width * 1.05, 0.044],
        [midY, width * 0.85, 0.036],
        [tipY * 1.05, 0, 0],
      ],
      4,
    );
  } else {
    shell(
      g,
      bladeMat,
      [
        [0.13, width, 0.038],
        [swellY, width * 1.35, 0.05],
        [midY, width * 0.72, 0.034],
        [tipY, 0, 0],
      ],
      4,
    );
  }

  // Serrations / Teeth for Fang, Dragon, Thunder
  if (cfg.style === "fang" || cfg.style === "dragon") {
    const count = cfg.style === "dragon" ? 7 : 5;
    for (let i = 0; i < count; i++) {
      const y = 0.42 + i * 0.16;
      const tooth = mesh(
        g,
        cone,
        i % 2 ? guardMat : energyMat,
        (i % 2 ? 1 : -1) * width * 1.05,
        y,
        0,
        0.022,
        0.08,
        0.022,
      );
      tooth.rotation.z = (i % 2 ? -1 : 1) * 1.1;
    }
  }

  // Glowing Magical Edge & Runes
  for (let k of [-1, 1]) {
    river(
      [
        new V(k * width, 0.16, 0),
        new V(k * width * 1.35, swellY, 0),
        new V(k * width * 0.72, midY, 0),
        new V(0, tipY, 0),
      ],
      0.0075 + level * 0.0007,
      energyMat,
      g,
    );
  }

  // Runes along center fuller
  const runeCount = Math.min(8, 2 + Math.floor(level * 0.7));
  for (let i = 0; i < runeCount; i++) {
    const ry = 0.36 + i * ((midY - 0.42) / Math.max(1, runeCount));
    const rune = mesh(
      g,
      box,
      energyMat,
      0,
      ry,
      0,
      0.014 + level * 0.0015,
      0.048,
      0.056,
    );
    if (level >= 7) rune.rotation.z = PI / 4;
  }

  // Floating halo ring on God Slayer or enhanced swords
  if (level >= 9 || enhance > 0) {
    const halo = mesh(
      g,
      new T.TorusGeometry(0.14, 0.009, 6, 24),
      energyMat,
      0,
      0.24,
      0,
    );
    halo.rotation.x = PI / 2;
  }

  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return g;
}

function applySwordToFighter(fighter, level = saveData.swordLevel, enhance = saveData.swordEnhance) {
  if (!fighter || !fighter.blade) return;
  const cfg = getSwordConfig(level, enhance);
  while (fighter.blade.children.length) {
    fighter.blade.remove(fighter.blade.children[0]);
  }
  const swordMesh = buildSwordMesh(level, enhance);
  fighter.blade.add(swordMesh);

  // Update ribbon trail & cold light color
  if (fighter.trailMat) {
    fighter.trailMat.uniforms.tone.value.set(...cfg.trailVec);
  }
  if (!fighter.big && typeof cold !== "undefined") {
    cold.color.setHex(cfg.energyHex);
  }
}

function purchaseSwordUpgrade() {
  const next = getNextSwordConfig();
  if (!next) return { ok: false, reason: "Maximum sword evolution reached" };
  if (saveData.souls < next.cost) {
    return { ok: false, reason: "Insufficient Demon Souls" };
  }
  const prevDamage = getSwordConfig().damage;
  saveData.souls -= next.cost;
  saveData.swordLevel = next.level;
  if (!saveData.unlockedAbilities.includes(next.abilityId)) {
    saveData.unlockedAbilities.push(next.abilityId);
  }
  saveData.equippedAbility = next.abilityId;
  saveGame();
  if (typeof hero !== "undefined") {
    applySwordToFighter(hero, saveData.swordLevel, saveData.swordEnhance);
  }
  return {
    ok: true,
    prevDamage,
    newSword: getSwordConfig(),
  };
}

function purchaseSwordEnhance() {
  if (!saveData.campaignCompleted && saveData.ngPlus <= 0) {
    return { ok: false, reason: "Complete the campaign to unlock Legendary Enhancement" };
  }
  const cost = getSwordEnhanceCost();
  if (saveData.souls < cost) {
    return { ok: false, reason: "Insufficient Demon Souls" };
  }
  const prevDamage = getSwordConfig().damage;
  saveData.souls -= cost;
  saveData.swordEnhance += 1;
  saveGame();
  if (typeof hero !== "undefined") {
    applySwordToFighter(hero, saveData.swordLevel, saveData.swordEnhance);
  }
  return {
    ok: true,
    prevDamage,
    newSword: getSwordConfig(),
  };
}
