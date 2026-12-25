// Special Abilities (E), Ultimate Ability (Q), Awakened Form (F) & Magic Energy
const ABILITY_DEFS = {
  frost: {
    id: "frost",
    name: "Frost Surge",
    swordLevel: 1,
    staminaCost: 34,
    cooldown: 3.0,
    range: 10,
    mult: 2.6,
    color: [0.29, 1.8, 4.0],
    desc: "Projects a surge of frost energy up to 10 units toward the demon.",
  },
  double_slash: {
    id: "double_slash",
    name: "Double Slash",
    swordLevel: 2,
    staminaCost: 26,
    cooldown: 3.2,
    range: 4.5,
    mult: 2.4,
    color: [4.0, 2.2, 0.4],
    desc: "Unleashes two rapid twin-arc slashes in quick succession.",
  },
  enhanced_frost: {
    id: "enhanced_frost",
    name: "Enhanced Frost",
    swordLevel: 3,
    staminaCost: 32,
    cooldown: 3.5,
    range: 11,
    mult: 2.8,
    slowDuration: 3.5,
    color: [0.4, 2.4, 4.8],
    desc: "Piercing cryo blast that chills and slows the demon for 3.5s.",
  },
  lightning_strike: {
    id: "lightning_strike",
    name: "Lightning Strike",
    swordLevel: 4,
    staminaCost: 34,
    cooldown: 4.0,
    range: 13,
    mult: 3.1,
    color: [4.5, 4.0, 0.7],
    desc: "Calls a sky-splitting lightning bolt directly onto the demon.",
  },
  fire_explosion: {
    id: "fire_explosion",
    name: "Fire Explosion",
    swordLevel: 5,
    staminaCost: 36,
    cooldown: 4.5,
    range: 7.5,
    mult: 3.4,
    color: [4.8, 1.1, 0.15],
    desc: "Detonates dragonfire around the knight, staggering nearby foes.",
  },
  shadow_dash: {
    id: "shadow_dash",
    name: "Shadow Dash",
    swordLevel: 6,
    staminaCost: 28,
    cooldown: 3.8,
    range: 11,
    mult: 3.0,
    color: [2.6, 0.6, 4.8],
    desc: "Blinks through the shadows to strike the demon with brief invulnerability.",
  },
  soul_siphon: {
    id: "soul_siphon",
    name: "Soul Siphon",
    swordLevel: 7,
    staminaCost: 34,
    cooldown: 5.0,
    range: 9,
    mult: 2.9,
    healPct: 0.14,
    color: [0.5, 4.4, 2.5],
    desc: "Rips spectral essence from the demon, restoring 14% of max HP.",
  },
  celestial_wave: {
    id: "celestial_wave",
    name: "Celestial Wave",
    swordLevel: 8,
    staminaCost: 32,
    cooldown: 3.8,
    range: 15,
    mult: 3.3,
    color: [2.0, 3.8, 5.0],
    desc: "Fires a long-range astral energy wave across the arena.",
  },
  meteor_strike: {
    id: "meteor_strike",
    name: "Meteor Strike",
    swordLevel: 9,
    staminaCost: 38,
    cooldown: 5.2,
    range: 14,
    mult: 3.8,
    color: [5.0, 2.8, 0.6],
    desc: "Summons three divine meteors to crash upon the demon.",
  },
  divine_ascension: {
    id: "divine_ascension",
    name: "Divine Wrath",
    swordLevel: 10,
    staminaCost: 36,
    cooldown: 4.8,
    range: 13,
    mult: 4.2,
    color: [5.0, 4.2, 2.4],
    desc: "Channels God Slayer radiance into a devastating judgment slash.",
  },
};

let magicEnergy = 0; // 0..100
let specialCooldown = 0;
let ultimateCooldown = 0;
let awakenedTime = 0; // >0 while awakened form is active
let awakenedCooldown = 0;
let ultimateCutscene = 0; // >0 during Q ultimate cinematic
let playerProjectiles = [];

function resetAbilities() {
  magicEnergy = 35;
  specialCooldown = 0;
  ultimateCooldown = 0;
  awakenedTime = 0;
  awakenedCooldown = 0;
  ultimateCutscene = 0;
  playerProjectiles = [];
}

function gainMagicEnergy(amount) {
  magicEnergy = Math.min(100, magicEnergy + amount);
}

function getEquippedAbility() {
  return ABILITY_DEFS[saveData.equippedAbility] || ABILITY_DEFS.frost;
}

function equipAbility(id) {
  if (saveData.unlockedAbilities.includes(id)) {
    saveData.equippedAbility = id;
    saveGame();
    return true;
  }
  return false;
}

function triggerSpecialEffect(ab, swordCfg, stats, hitCallback) {
  const dmg = Math.round(swordCfg.damage * ab.mult * stats.magicMult);
  const dist = H.distanceTo(B);

  if (ab.id === "frost" || ab.id === "enhanced_frost") {
    if (dist <= ab.range) {
      hitCallback(dmg, B.clone().setY(2.4), ab.color);
      if (ab.slowDuration && typeof bossSlowTimer !== "undefined") {
        bossSlowTimer = ab.slowDuration;
      }
    }
    for (let i = 0; i < 28; i++) {
      emit(
        hero.base.clone().lerp(B.clone().setY(2.4), R()),
        new V(R() - 0.5, R(), R() - 0.5),
        ab.color,
        0.3,
        0.3,
        2,
      );
    }
  } else if (ab.id === "double_slash") {
    if (dist <= 5.6) {
      hitCallback(Math.round(dmg * 0.55), B.clone().setY(2.1), ab.color);
      setTimeout(() => {
        if (state === "play" && bhp > 0 && H.distanceTo(B) <= 6.2) {
          hitCallback(Math.round(dmg * 0.6), B.clone().setY(2.4), ab.color);
        }
      }, 170);
    }
  } else if (ab.id === "lightning_strike") {
    const target = B.clone();
    if (dist <= ab.range) {
      hitCallback(dmg, target.clone().setY(2.6), ab.color);
    }
    for (let i = 0; i < 30; i++) {
      emit(
        target.clone().setY(i * 0.45),
        new V((R() - 0.5) * 2, (R() - 0.5) * 2, (R() - 0.5) * 2),
        ab.color,
        0.26,
        0.35,
        0,
      );
    }
    flash.position.copy(target).setY(4);
    flash.intensity = 220;
    shake = Math.max(shake, 0.25);
  } else if (ab.id === "fire_explosion") {
    explode(H.clone().setY(1.2), true);
    if (dist <= ab.range) {
      hitCallback(dmg, B.clone().setY(2.2), ab.color);
    }
    shake = Math.max(shake, 0.28);
  } else if (ab.id === "shadow_dash") {
    inv = Math.max(inv, 0.45);
    const dir = B.clone().sub(H).setY(0).normalize();
    const dashDist = Math.min(8.5, Math.max(2, dist - 2.4));
    H.addScaledVector(dir, dashDist);
    H.clampLength(0, 15);
    for (let i = 0; i < 24; i++) {
      emit(H.clone().setY(1.2), new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(3), ab.color, 0.25, 0.35, 0);
    }
    if (H.distanceTo(B) <= 5.2) {
      hitCallback(dmg, B.clone().setY(2.2), ab.color);
    }
  } else if (ab.id === "soul_siphon") {
    if (dist <= ab.range) {
      hitCallback(dmg, B.clone().setY(2.3), ab.color);
      const heal = Math.round(stats.maxHP * (ab.healPct || 0.14));
      hp = Math.min(stats.maxHP, hp + heal);
      for (let i = 0; i < 18; i++) {
        emit(
          B.clone().lerp(H.clone().setY(1.2), i / 18),
          new V(0, 1, 0),
          ab.color,
          0.22,
          0.35,
          0,
        );
      }
    }
  } else if (ab.id === "celestial_wave") {
    const dir = B.clone().sub(H).setY(0).normalize();
    playerProjectiles.push({
      p: H.clone().setY(1.4).addScaledVector(dir, 1.2),
      v: dir.multiplyScalar(22),
      dmg,
      color: ab.color,
      life: 1.1,
      radius: 1.8,
    });
  } else if (ab.id === "meteor_strike") {
    for (let m = 0; m < 3; m++) {
      setTimeout(() => {
        if (state !== "play" || bhp <= 0) return;
        const pos = B.clone().add(new V((R() - 0.5) * 2.5, 0, (R() - 0.5) * 2.5));
        explode(pos.clone().setY(0.5), true);
        if (pos.distanceTo(B) < 4.5) {
          hitCallback(Math.round(dmg * 0.42), B.clone().setY(2.2), ab.color);
        }
      }, m * 160);
    }
  } else if (ab.id === "divine_ascension") {
    explode(B.clone().setY(2.0), true);
    if (dist <= ab.range) {
      hitCallback(dmg, B.clone().setY(2.4), ab.color);
    }
    for (let i = 0; i < 36; i++) {
      emit(
        H.clone().lerp(B.clone().setY(2.2), R()),
        new V((R() - 0.5) * 4, R() * 4, (R() - 0.5) * 4),
        ab.color,
        0.32,
        0.45,
        1,
      );
    }
  }
}

function triggerUltimate(swordCfg, stats, hitCallback) {
  if (magicEnergy < 100 || ultimateCooldown > 0) return false;
  magicEnergy = 0;
  ultimateCooldown = 14;
  ultimateCutscene = 1.05;
  inv = Math.max(inv, 1.2);
  pAct = "leap";
  pt = 0;
  pHit = true;

  const dmg = Math.round(swordCfg.damage * 5.2 * stats.magicMult);
  const col = swordCfg.impactColor || [5, 3.8, 1.5];

  sound(72, 1.1);
  flash.position.copy(H).setY(2.5);
  flash.intensity = 280;

  setTimeout(() => {
    if (state !== "play" || bhp <= 0) return;
    explode(B.clone().setY(2.0), true);
    shake = 0.42;
    sound(46, 1.3);
    if (H.distanceTo(B) <= 14) {
      hitCallback(dmg, B.clone().setY(2.5), col);
    }
  }, 420);

  return true;
}

function triggerAwakenedForm() {
  if (awakenedTime > 0 || awakenedCooldown > 0 || magicEnergy < 50) return false;
  magicEnergy -= 50;
  awakenedTime = 12.0;
  awakenedCooldown = 25.0;
  sound(196, 0.8);
  flash.position.copy(H).setY(1.5);
  flash.intensity = 200;
  for (let i = 0; i < 40; i++) {
    emit(
      H.clone().setY(1),
      new V((R() - 0.5) * 6, R() * 5, (R() - 0.5) * 6),
      [5, 4, 1.4],
      0.2,
      0.6,
      2,
    );
  }
  return true;
}

function updatePlayerProjectiles(dt, hitCallback) {
  for (let i = playerProjectiles.length - 1; i >= 0; i--) {
    const pr = playerProjectiles[i];
    pr.life -= dt;
    pr.p.addScaledVector(pr.v, dt);
    emit(pr.p, new V(0, 0.5, 0), pr.color, 0.35, 0.25, 0);
    if (pr.p.distanceTo(B.clone().setY(1.8)) < pr.radius + 1.2) {
      hitCallback(pr.dmg, pr.p.clone(), pr.color);
      explode(pr.p, false);
      playerProjectiles.splice(i, 1);
      continue;
    }
    if (pr.life <= 0) {
      playerProjectiles.splice(i, 1);
    }
  }
}
