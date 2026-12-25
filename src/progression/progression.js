// Demon Soul Economy, Victory Rewards, Performance Bonuses & Soul Particles
let battleStats = {
  startTime: 0,
  duration: 0,
  damageDealt: 0,
  damageTaken: 0,
  consecutiveDodges: 0,
  maxConsecutiveDodges: 0,
  awarded: false,
  soulOrbs: [],
};

function resetBattleStats() {
  battleStats = {
    startTime: performance.now(),
    duration: 0,
    damageDealt: 0,
    damageTaken: 0,
    consecutiveDodges: 0,
    maxConsecutiveDodges: 0,
    awarded: false,
    soulOrbs: [],
  };
}

function calculateVictoryRewards(levelCfg, durationSec) {
  const isFirstClear = !saveData.completedLevels.includes(levelCfg.id);
  const baseSouls = isFirstClear
    ? levelCfg.reward
    : Math.round(levelCfg.reward * 0.4);

  const bonuses = [];
  let bonusTotal = 0;

  if (battleStats.damageTaken === 0) {
    const b = Math.round(levelCfg.reward * 0.25);
    bonuses.push({ label: "UNTOUCHED (No Damage)", amount: b });
    bonusTotal += b;
  }
  if (durationSec <= levelCfg.targetTime) {
    const b = Math.round(levelCfg.reward * 0.15);
    bonuses.push({ label: `SWIFT SLAYER (<${levelCfg.targetTime}s)`, amount: b });
    bonusTotal += b;
  }
  if (battleStats.maxConsecutiveDodges >= 3) {
    const b = Math.round(levelCfg.reward * 0.1);
    bonuses.push({
      label: `SHADOW DANCER (${battleStats.maxConsecutiveDodges} Dodges)`,
      amount: b,
    });
    bonusTotal += b;
  }

  return {
    isFirstClear,
    baseSouls,
    bonuses,
    bonusTotal,
    totalSouls: baseSouls + bonusTotal,
  };
}

function awardVictory(levelCfg) {
  if (battleStats.awarded) return null;
  battleStats.awarded = true;

  const rewards = calculateVictoryRewards(levelCfg, battleStats.duration);
  saveData.souls += rewards.totalSouls;

  if (!saveData.completedLevels.includes(levelCfg.id)) {
    saveData.completedLevels.push(levelCfg.id);
    saveData.completedLevels.sort((a, b) => a - b);
  }
  if (levelCfg.id >= saveData.highestUnlockedLevel && levelCfg.id < 10) {
    saveData.highestUnlockedLevel = levelCfg.id + 1;
  }

  const prevBest = saveData.bestTimes[levelCfg.id];
  const dur = Math.round(battleStats.duration * 10) / 10;
  if (!prevBest || dur < prevBest) {
    saveData.bestTimes[levelCfg.id] = dur;
  }

  let unlockedNGPlus = false;
  if (levelCfg.id === 10 && !saveData.campaignCompleted) {
    saveData.campaignCompleted = true;
    unlockedNGPlus = true;
  }

  saveGame();

  // Spawn animated golden soul particles flowing from boss to player
  spawnSoulBurst(B.clone().setY(2.5), Math.min(48, 16 + Math.floor(rewards.totalSouls / 60)));

  return {
    ...rewards,
    unlockedNGPlus,
    nextUnlocked: levelCfg.id < 10 ? levelCfg.id + 1 : null,
  };
}

function spawnSoulBurst(origin, count = 24) {
  for (let i = 0; i < count; i++) {
    const spread = new V(
      (R() - 0.5) * 4,
      1 + R() * 3.5,
      (R() - 0.5) * 4,
    );
    battleStats.soulOrbs.push({
      p: origin.clone().add(spread),
      v: spread.clone().multiplyScalar(1.5),
      age: 0,
      delay: i * 0.03,
      life: 1.4,
    });
  }
}

function updateSoulOrbs(dt) {
  for (let i = battleStats.soulOrbs.length - 1; i >= 0; i--) {
    const orb = battleStats.soulOrbs[i];
    orb.age += dt;
    if (orb.age < orb.delay) continue;
    const target = H.clone().setY(1.2);
    const dir = target.clone().sub(orb.p);
    const dist = dir.length();
    if (dist < 0.45 || orb.age > orb.delay + orb.life) {
      if (typeof emit === "function") {
        emit(target, new V(0, 1.5, 0), [5, 3.6, 0.8], 0.14, 0.25, 0);
      }
      battleStats.soulOrbs.splice(i, 1);
      continue;
    }
    dir.normalize();
    const speed = 7 + (orb.age - orb.delay) * 18;
    orb.p.addScaledVector(dir, speed * dt);
    if (typeof emit === "function") {
      emit(
        orb.p,
        new V((R() - 0.5) * 0.5, (R() - 0.5) * 0.5, (R() - 0.5) * 0.5),
        [5, 3.5, 0.7],
        0.16,
        0.22,
        0,
      );
    }
  }
}
