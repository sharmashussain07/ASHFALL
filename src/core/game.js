const keys = {},
  vel = new V(),
  dodge = new V(),
  forward = new V(),
  right = new V(),
  eye = new V(),
  look = new V(),
  mark = new V(),
  knock = new V();

const actions = {
  light: [0.47, 9],
  left: [0.49, 10],
  spin: [0.69, 14],
  heavy: [0.84, 22],
  leap: [0.94, 26],
  special: [0.74, 30],
};

let currentLevel = getLevelConfig(1);
let state = "menu";
let hp = 100,
  bhp = 540,
  st = 100,
  playerMaxHP = 100,
  playerMaxStamina = 100,
  bossMaxHP = 540;
let stun,
  inv,
  regen,
  freeze,
  shake,
  roll,
  jump,
  buffer,
  ttl,
  combo,
  chain,
  pAct,
  pt,
  pHit,
  bAct,
  bt,
  span,
  bHit,
  bSpecialFired,
  delay,
  queue,
  cycle,
  rage,
  ending,
  locked,
  orbit,
  pitch,
  last,
  stagger,
  staggerMeter,
  aim;
let victoryRewardInfo = null;

for (let bar of [health, life, magic]) {
  if (bar) bar.before(document.createElement("span"));
}

// Sync initial quality from save
if (typeof saveData !== "undefined" && saveData.settings) {
  quality = saveData.settings.quality;
  onresize();
}

function enterMode(mode) {
  state = mode;
  document.exitPointerLock?.();
  forgeGroup.visible = mode === "forge";
  if (mode === "menu") {
    applyEnvironmentTheme(LEVELS[0]);
    H.set(0.85, 0, 1.8);
    hero.root.visible = true;
    hero.root.rotation.y = 0.45;
    hero.lift = 0;
    boss.root.visible = false;
    rays.visible = false;
    applySwordToFighter(hero, saveData.swordLevel, saveData.swordEnhance);
  } else if (mode === "forge") {
    hero.root.visible = false;
    boss.root.visible = false;
    rays.visible = false;
    refreshForgeSword(saveData.swordLevel, saveData.swordEnhance);
  } else if (["map", "upgrades", "settings", "controls"].includes(mode)) {
    hero.root.visible = false;
    boss.root.visible = false;
  }
  showScreen(mode);
}

function startCampaignLevel(levelId) {
  if (levelId > saveData.highestUnlockedLevel) return;
  currentLevel = getLevelConfig(levelId);
  applyEnvironmentTheme(currentLevel);
  reset();
  showScreen("ready");
}

function reset() {
  const stats = getPlayerStats();
  playerMaxHP = stats.maxHP;
  playerMaxStamina = stats.maxStamina;
  bossMaxHP = currentLevel.hp;

  H.set(-1, 0, 6);
  B.set(0, 0, -5);
  vel.setScalar(0);
  knock.setScalar(0);
  state = "ready";
  hp = playerMaxHP;
  st = playerMaxStamina;
  bhp = bossMaxHP;
  victoryRewardInfo = null;

  queue = [];
  locked = true;
  rage = false;
  stun =
    inv =
    regen =
    freeze =
    shake =
    roll =
    jump =
    ttl =
    combo =
    chain =
    pt =
    bt =
    cycle =
    ending =
    orbit =
    pitch =
    stagger =
    staggerMeter =
      0;
  buffer = pAct = bAct = "";
  span = 1;
  delay = 1.05;
  aim = 0;
  bSpecialFired = false;
  heat.value = 1;

  for (let o of fragments) o.visible = false;
  waveLife = 0;
  flash.intensity = 0;
  hero.lift = 0;
  hero.root.rotation.y = PI;
  boss.root.rotation.y = 0;
  for (let f of [boss, hero]) {
    f.root.visible = true;
    f.root.scale.setScalar(f.big ? currentLevel.bossStyle.scale : 1);
    f.trail = [];
    f.hurt = f.walk = 0;
  }
  boss.root.traverse((o) => (o.visible = true));
  for (let o of pool) o.life = 0;

  applySwordToFighter(hero, saveData.swordLevel, saveData.swordEnhance);
  resetBossAI(currentLevel);
  resetAbilities();
  resetBattleStats();

  const titleEl = document.getElementById("boss-title");
  if (titleEl) {
    titleEl.textContent =
      currentLevel.title +
      (currentLevel.ngPlus > 0 ? ` · NG+${currentLevel.ngPlus}` : "");
  }

  eye.set(0.4, 1.76, 12.5);
  look.set(0, 3.1, -1);
  msg.innerHTML = `✦　 ${currentLevel.name.toUpperCase()} — CLICK TO ENGAGE　 ✦`;
  tips.hidden = false;
  setHUDVisible(true);
}

function input(k) {
  if (k.startsWith("Digit") && +k[5] >= 1 && +k[5] <= 3) {
    quality = +k[5] - 1;
    saveData.settings.quality = quality;
    saveGame();
    onresize();
    return;
  }
  if (state === "ready") {
    audio ??= new AudioContext();
    state = "play";
    battleStats.startTime = performance.now();
    tips.hidden = true;
    msg.innerHTML = "";
    setHUDVisible(true);
    return;
  }
  if (k === "KeyP" && ["play", "pause"].includes(state)) {
    state = state === "play" ? "pause" : "play";
    msg.innerHTML = state === "pause" ? "PAUSED　 ·　 P TO RESUME" : "";
    tips.hidden = state !== "pause";
    updateCombatAbilityHUD();
    return;
  }
  if (state !== "play" || entranceTimer > 0) return;

  if (k === "Tab" || k === "KeyV" || k === "LockToggle") {
    locked = !locked;
    orbit = locked ? 0 : Math.atan2(eye.x - H.x, eye.z - H.z);
    return;
  }
  if (k === "KeyQ") {
    const swordCfg = getSwordConfig();
    const stats = getPlayerStats();
    triggerUltimate(swordCfg, stats, applyPlayerHit);
    return;
  }
  if (k === "KeyF") {
    triggerAwakenedForm();
    return;
  }
  if (["KeyJ", "KeyK", "KeyE", "Heavy", "Space", "KeyC"].includes(k)) {
    buffer = k;
    ttl = 0.29;
  }
}

onkeydown = (e) => {
  if (e.code === "Tab" && state === "play") e.preventDefault();
  keys[e.code] = 1;
  if (!e.repeat) input(e.code);
};
onkeyup = (e) => (keys[e.code] = 0);

onpointerdown = (e) => {
  if (state === "forge" && !forgeAnim.active) {
    forgeDragging = true;
    forgeLastX = e.clientX;
    forgeLastY = e.clientY;
    return;
  }
  if (state === "ready") {
    renderer.domElement.requestPointerLock?.()?.catch(() => {});
    input(e.button === 2 ? "Heavy" : "KeyJ");
    return;
  }
  if (state === "play") {
    if (e.button === 1) {
      e.preventDefault();
      input("LockToggle");
    } else {
      input(e.button === 2 ? "Heavy" : "KeyJ");
    }
  }
};

onpointerup = () => {
  forgeDragging = false;
};

onmousemove = (e) => {
  if (state === "forge" && forgeDragging && !forgeAnim.active) {
    forgeYaw += (e.clientX - forgeLastX) * 0.012;
    forgePitch = Math.max(
      -0.8,
      Math.min(0.8, forgePitch + (e.clientY - forgeLastY) * 0.01),
    );
    forgeLastX = e.clientX;
    forgeLastY = e.clientY;
    return;
  }
  if (state === "play") {
    const sens = saveData.settings?.sensitivity || 1.0;
    orbit -= e.movementX * 0.004 * sens;
    pitch = Math.max(-0.85, Math.min(2, pitch + e.movementY * 0.01 * sens));
    if (locked) orbit = Math.max(-0.62, Math.min(0.62, orbit));
  }
};

oncontextmenu = (e) => e.preventDefault();
onblur = () => {
  forgeDragging = false;
  for (let k in keys) keys[k] = 0;
  if (state === "play") input("KeyP");
};

function applyPlayerHit(damage, point, particleColor) {
  if (bhp <= 0 || bAct === "rage") return;
  let dmg = damage;
  if (bossBlocking) {
    dmg = Math.round(dmg * 0.35);
    sound(260, 0.25);
  }
  // Critical hit check
  const stats = getPlayerStats();
  const isCrit = R() < stats.critChance;
  if (isCrit) dmg = Math.round(dmg * 1.55);
  if (awakenedTime > 0) dmg = Math.round(dmg * 1.35);

  bhp = Math.max(0, bhp - dmg);
  battleStats.damageDealt += dmg;
  staggerMeter += dmg;
  boss.hurt = 0.59;
  shake = Math.max(shake, isCrit ? 0.19 : 0.13);
  freeze = 0.05;
  gainMagicEnergy(isCrit ? 12 : 8);

  const swordCfg = getSwordConfig();
  const swordMultiplier = swordCfg.damage / 19;
  const staggerThreshold = Math.round(138 * Math.sqrt(swordMultiplier));
  if (staggerMeter >= staggerThreshold && !queue.length && !bossBlocking) {
    stagger = 0.48;
    staggerMeter = 0;
    bAct = "";
    delay = 0.81;
  }

  if (point) {
    explode(point);
    if (particleColor) {
      for (let i = 0; i < 10; i++) {
        emit(
          point,
          new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(6),
          particleColor,
          0.18,
          0.35,
          6,
        );
      }
    }
  }
  sound(isCrit ? 210 : 168, 0.42);
}

function player(dt, dist) {
  const stats = getPlayerStats();
  const swordCfg = getSwordConfig();
  const ab = getEquippedAbility();

  ttl -= dt;
  inv -= dt;
  regen -= dt;
  stun -= dt;
  chain -= dt;
  specialCooldown = Math.max(0, specialCooldown - dt);
  ultimateCooldown = Math.max(0, ultimateCooldown - dt);
  awakenedCooldown = Math.max(0, awakenedCooldown - dt);
  awakenedTime = Math.max(0, awakenedTime - dt);
  ultimateCutscene = Math.max(0, ultimateCutscene - dt);

  let x = +!!keys.KeyD - !!keys.KeyA,
    z = +!!keys.KeyW - !!keys.KeyS;
  let dir = forward
    .clone()
    .multiplyScalar(z)
    .addScaledVector(right, x)
    .normalize();
  if (!locked)
    dir.applyAxisAngle(Y, orbit - Math.atan2(-forward.x, -forward.z));

  if (
    ttl > 0 &&
    stun <= 0 &&
    !roll &&
    (!pAct || pt > 0.81 || (buffer === "Space" && pt > 0.58))
  ) {
    if (buffer === "Space" && st >= stats.dodgeCost) {
      dodge.copy(dir.lengthSq() ? dir : right);
      roll = 0.53;
      inv = stats.dodgeInvuln;
      st -= stats.dodgeCost;
      pAct = "";
      sound(118, 0.25);
      // Track successful dodge if boss is mid-attack
      if (bAct && bt > 0.2 && bt < 0.85) {
        battleStats.consecutiveDodges += 1;
        battleStats.maxConsecutiveDodges = Math.max(
          battleStats.maxConsecutiveDodges,
          battleStats.consecutiveDodges,
        );
        gainMagicEnergy(9);
      }
    } else if (buffer === "KeyC" && !jump) {
      jump = 0.72;
    } else if (buffer === "KeyE") {
      if (st >= ab.staminaCost && specialCooldown <= 0) {
        st -= ab.staminaCost;
        pAct = "special";
        pt = 0;
        pHit = true;
        specialCooldown = ab.cooldown;
        sound(280, 0.45);
        triggerSpecialEffect(ab, swordCfg, stats, applyPlayerHit);
      }
    } else if (buffer !== "Space" && buffer !== "KeyC" && buffer !== "KeyE") {
      let a =
        { KeyK: "leap", Heavy: "heavy" }[buffer] ||
        ["light", "left", "spin"][chain > 0 ? combo % 3 : 0];
      if (st >= actions[a][1]) {
        st -= actions[a][1];
        pAct = a;
        pt = 0;
        pHit = false;
        combo = a === "light" ? 1 : combo + 1;
        chain = 1.03;
        sound(a === "heavy" ? 92 : 330, 0.41);
      }
    }
    ttl = 0;
    if (roll || (pAct && pt === 0)) regen = 0.27;
  }

  let sprint =
    (keys.ShiftLeft || keys.ShiftRight) && dir.lengthSq() && !pAct && st > 1;
  if (sprint) {
    st -= dt * 13;
    regen = 0.34;
  }
  const regenRate = stats.staminaRegen * (awakenedTime > 0 ? 1.45 : 1);
  if (regen <= 0) st = Math.min(playerMaxStamina, st + dt * regenRate);

  const speedMult = awakenedTime > 0 ? 1.2 : 1.0;
  vel.lerp(
    dir.multiplyScalar(
      (stun > 0 ? 0 : pAct ? 1.54 : sprint ? 8.3 : 4.7) * speedMult,
    ),
    1 - Math.exp(-dt * 14),
  );
  if (roll) {
    roll = Math.max(0, roll - dt);
    H.addScaledVector(dodge, dt * 9.3 * speedMult);
  } else H.addScaledVector(vel, dt);
  H.addScaledVector(knock, dt);
  knock.multiplyScalar(Math.exp(-dt * 8));
  jump = Math.max(0, jump - dt);

  if (pAct) {
    pt += dt / actions[pAct][0];
    if (pt < 0.47 && dist > 2.44)
      H.addScaledVector(forward, dt * (pAct === "leap" ? 10 : 4));
    if (pt >= 1) pAct = "";
  }

  hero.lift = Math.max(
    sin((jump / 0.72) * PI) * 1.21,
    pAct === "leap" ? sin(pt * PI) * 1.57 : 0,
  );
  hero.rollAngle = tau * (1 - roll / 0.53);
  H.clampLength(0, 15);

  if (awakenedTime > 0 && R() < dt * 24) {
    emit(
      H.clone().setY(0.5 + R() * 1.5),
      new V((R() - 0.5) * 1.2, 2.2, (R() - 0.5) * 1.2),
      [5, 3.8, 1.0],
      0.14,
      0.35,
      -1,
    );
  }
}

function startBoss(name) {
  bAct = name;
  bt = 0;
  bHit = false;
  bSpecialFired = false;
  bossBlocking = name === "block";
  aim = Math.atan2(-forward.x, -forward.z);
  mark.copy(H);
  span = getBossAttackSpan(name, currentLevel, bossPhase);
  sound(name === "rage" ? 44 : 61, 0.59);
}

function enemy(dt, dist) {
  let speed = 0;
  bossSlowTimer = Math.max(0, bossSlowTimer - dt);

  // Multi-phase transformation check (triggers once per threshold)
  const nextThreshold = currentLevel.phases[bossPhase];
  if (nextThreshold && bhp <= bossMaxHP * nextThreshold) {
    bossPhase += 1;
    rage = true;
    queue = [];
    stagger = 0;
    bossBlocking = false;
    applyBossAppearance(currentLevel, bossPhase);
    startBoss("rage");
    explode(B.clone().setY(2.2), true);
    shake = 0.34;
    return 0;
  }

  delay -= dt;
  stagger -= dt;
  if (stagger > 0) return 0;

  const slowFactor = bossSlowTimer > 0 ? 0.72 : 1.0;

  if (!bAct) {
    bossBlocking = false;
    aim = Math.atan2(-forward.x, -forward.z);
    if (delay <= 0) {
      if (!queue.length) {
        queue = chooseBossQueue(currentLevel, bossPhase, dist, cycle++);
      }
      startBoss(queue.shift());
    } else if (dist > 3.84) {
      speed = (2.65 + bossPhase * 0.65 + currentLevel.id * 0.08) * slowFactor;
      B.addScaledVector(forward, -speed * dt);
    }
  } else {
    bt += dt / span;
    if (bt < 0.39) {
      aim = Math.atan2(-forward.x, -forward.z);
      if (bAct === "vent") mark.copy(H);
    }
    if ((bAct === "crash" || bAct === "charge") && bt > 0.25 && bt < 0.65) {
      B.lerp(mark, Math.min(1, dt / (span * (0.66 - bt))));
    }
    if (["sweep", "return", "slam"].includes(bAct) && bt < 0.52 && dist > 3.8) {
      speed = 2.8 * slowFactor;
      B.addScaledVector(forward, -dt * speed);
    }
    if (!bSpecialFired && bt >= 0.64) {
      bSpecialFired = true;
      executeBossSpecial(bAct, currentLevel);
    }
    if (bt >= 1) {
      bossBlocking = false;
      const baseDelay = Math.max(0.42, 1.01 - bossPhase * 0.24 - currentLevel.id * 0.03);
      delay = queue.length ? 0.05 : baseDelay;
      bAct = "";
      bt = 0;
    }
  }

  B.clampLength(0, 12.5);
  return speed;
}

function hurt(n) {
  if (inv > 0 || hp <= 0 || state !== "play") return;
  const stats = getPlayerStats();
  const mitigated = Math.max(1, Math.round(n * (1 - stats.defensePct / 100)));
  hp = Math.max(0, hp - mitigated);
  battleStats.damageTaken += mitigated;
  battleStats.consecutiveDodges = 0;

  inv = 0.73;
  stun = 0.34;
  hero.hurt = 1;
  knock.copy(forward).multiplyScalar(-14);
  shake = 0.24;
  pAct = "";
  sound(51, 0.44);
}

function resolve() {
  const swordCfg = getSwordConfig();
  const swordMultiplier = swordCfg.damage / 19;

  if (hero.active && !pHit && bAct !== "rage") {
    let point = contactPoint(hero, boss);
    if (point) {
      pHit = true;
      const baseAttackDamage = { heavy: 42, leap: 38, spin: 33 }[pAct] || 19;
      const finalAttackDamage = Math.round(baseAttackDamage * swordMultiplier);
      applyPlayerHit(finalAttackDamage, point, swordCfg.impactColor);
    }
  }

  if (bhp && bAct && !bHit) {
    if (
      ["sweep", "return"].includes(bAct) &&
      boss.active &&
      contactPoint(boss, hero)
    ) {
      bHit = true;
      hurt(currentLevel.lightDmg);
      explode(H.clone().setY(1));
    }
    if (["slam", "crash", "charge", "vent", "rage"].includes(bAct) && bt >= 0.68) {
      bHit = true;
      if (bAct === "slam") mark.copy(boss.tip).lerp(mark, 0.52).setY(0);
      if (bAct === "rage" || bAct === "crash" || bAct === "charge") mark.copy(B);
      explode(mark, true);
      shake = 0.29;
      sound(44, 1.2);
      if (
        bAct !== "rage" &&
        (H.distanceTo(mark) < (bAct === "vent" ? 3.1 : 5.7) ||
          (bAct === "slam" && contactPoint(boss, hero)))
      ) {
        hurt(currentLevel.heavyDmg);
      }
    }
  }

  if (!hp || !bhp) {
    vel.setScalar(0);
    roll = jump = hero.lift = 0;
    state = "finish";
    bAct = pAct = "";
    battleStats.duration = (performance.now() - battleStats.startTime) / 1000;
    if (!bhp) {
      victoryRewardInfo = awardVictory(currentLevel);
    }
    document.exitPointerLock?.();
  }
}

function finale(dt) {
  ending += dt;
  updateSoulOrbs(dt);

  if (!bhp) {
    B.addScaledVector(forward, dt * 1.2 * clamp(1 - ending));
    heat.value = 2 + ending;
    rays.visible = true;
    rays.position.copy(B).setY(4 - ending * 0.61);
    rays.rotation.y += dt;
    rays.scale.setScalar(
      smooth(ending / 2.1) * (1 - smooth((ending - 2.6) / 1.2)),
    );
    for (let o of rays.children)
      o.material.uniforms.opacity.value = 0.67 + 0.32 * sin(o.id + ending * 11);
    if (ending > 2.48 && ending < 3.62)
      boss.root.traverse((o) => {
        if (o.isMesh) o.visible = ending < 2.52 + (o.id % 11) * 0.08;
      });
    if (ending >= 2.48 && ending - dt < 2.48) {
      explode(B.clone().setY(2.4), true);
      shake = 0.34;
      sound(47, 1.6);
    }
    if (ending > 2.48) {
      boss.root.scale.setScalar(
        currentLevel.bossStyle.scale * (1 - smooth((ending - 2.48) / 1.15)) + 0.001,
      );
      boss.root.visible = ending < 3.63;
    }
    if (ending < 3.74)
      for (let i = 0; i < 14; i++)
        emit(
          B.clone().setY(R() * 5),
          new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(10),
          spark,
          0.11,
          1.5,
          5,
        );
  }
  if (ending > (bhp ? 2 : 4.55)) {
    state = "over";
    msg.innerHTML = "";
    if (!bhp && victoryRewardInfo) {
      showVictoryMenu(currentLevel, victoryRewardInfo);
    } else {
      showDefeatMenu(currentLevel);
    }
  }
}

function environment(dt) {
  let t = time.value;
  heat.value =
    ending && !bhp
      ? 2 + ending
      : (rage ? 1.72 : 1.12) +
        0.18 * sin(t * 4) +
        (bAct ? sin(bt * PI) * 0.67 : 0);
  sun.intensity = currentLevel.envTheme.sunIntensity + (rage ? 0.8 : 0);
  firelight.intensity = 192 + 45 * sin(t * 7);
  burn.position.copy(boss.base);
  burn.intensity = boss.root.visible ? 82 * heat.value : 0;
  cold.position.copy(hero.tip);
  cold.intensity = hero.active ? 32 : 6;

  if (boss.root.visible) {
    for (let i = 0; i < (rage ? 4 : 2); i++)
      plume(boss.base.clone().lerp(boss.tip, R()), 0.68);
    for (let arm of boss.arms)
      plume(arm.arm.getWorldPosition(new V()).addScaledVector(Y, 0.91), 0.73);
  }
  for (let v of vents) if (R() < dt * 20) plume(v, v.y > 2 ? 4 : 1.64);
  if (R() < dt * 9)
    emit(
      new V(R() * 28 - 14, 14, R() * 28 - 14),
      new V(2, -3, 0),
      currentLevel.envTheme.particleColor || spark,
      0.065,
      4,
      1,
    );

  // NG+ Cosmetic Armor Aura
  if (hero.root.visible && saveData.cosmeticAura && saveData.cosmeticAura !== "none" && R() < dt * 18) {
    const auraColors = {
      ember: [5, 1.8, 0.2],
      void: [2.5, 0.6, 5],
      celestial: [2.2, 4.0, 5],
    };
    emit(
      H.clone().setY(0.5 + R() * 1.4),
      new V((R() - 0.5) * 0.8, 1.4, (R() - 0.5) * 0.8),
      auraColors[saveData.cosmeticAura] || spark,
      0.1,
      0.5,
      -0.5,
    );
  }

  let warn = ["vent", "crash", "slam", "charge", "quake", "frostnova", "shockwave"].includes(bAct);
  scars.forEach((o) => {
    o.visible = warn || waveLife > 0;
    o.position.copy(warn && !bHit ? mark : wave.position).setY(0.015);
    o.scale.setScalar(warn ? 0.22 + bt : Math.max(0.01, waveLife * 2));
  });
  if (bAct === "vent" && bHit)
    for (let i = 0; i < 10; i++)
      plume(mark.clone().add(new V(R() * 3 - 1.5, 0, R() * 3 - 1.5)), 3.4);
  particles(dt);
}

function camera(dt, dist) {
  let pull = ["slam", "crash", "rage"].includes(bAct) ? sin(bt * PI) * 2.2 : 0;
  let radius =
    6.3 +
    Math.max(0, 9 - dist) * 0.68 +
    pull +
    ending * 0.67 -
    (ultimateCutscene > 0 ? 1.6 : 0);
  if (locked) orbit *= Math.exp(-dt * 2.3);
  let back = locked
    ? forward.clone().negate().applyAxisAngle(Y, orbit)
    : new V(sin(orbit), 0, cos(orbit));
  let targetEye = H.clone()
    .addScaledVector(back, radius)
    .addScaledVector(right, 1.3)
    .setY(1.65 + pitch + Math.max(0, 8 - dist) * 0.24 + pull * 0.31);
  let origin = H.clone().setY(1.38),
    line = new T.Line3(origin, targetEye);
  for (let w of walls) {
    let p = w.clone().setY(targetEye.y),
      q = line.closestPointToPoint(p, true, new V());
    if (q.distanceTo(p) < 2.65)
      targetEye.lerpVectors(
        origin,
        q,
        Math.max(0.12, 1 - 2.8 / origin.distanceTo(q)),
      );
  }
  eye.lerp(targetEye, 1 - Math.exp(-dt * 6.4));
  let targetLook = locked
    ? H.clone()
        .lerp(B, 0.53)
        .setY(3.11 + pull * 0.31 + pitch * 0.27)
    : H.clone()
        .addScaledVector(back, -5)
        .setY(2.9 - pitch);
  look.lerp(targetLook, 1 - Math.exp(-dt * 9));

  const shakeScale = saveData.settings?.cameraShake === false ? 0 : 1;
  shake *= Math.exp(-dt * 10);
  cam.position
    .copy(eye)
    .addScaledVector(right, shake * shakeScale * sin(time.value * 117));
  cam.position.y += shake * shakeScale * sin(time.value * 89);
  cam.fov = mix(
    cam.fov,
    52 + clamp((9 - dist) / 6) * 7 + vel.length() * 0.52,
    1 - Math.exp(-dt * 5),
  );
  cam.updateProjectionMatrix();
  cam.lookAt(look);
  cam.updateMatrixWorld();
  sky.position.copy(eye);

  let pos = B.clone().setY(4).project(cam);
  lock.hidden = !locked || state !== "play";
  lock.style.left = (pos.x + 1) * 50 + "%";
  lock.style.top = (1 - pos.y) * 50 + "%";

  const bossHealthPercent = (bhp / bossMaxHP) * 100;
  const playerHealthPercent = (hp / playerMaxHP) * 100;
  const staminaPercent = (st / playerMaxStamina) * 100;

  for (let [bar, value] of [
    [life, playerHealthPercent],
    [health, bossHealthPercent],
    [energy, staminaPercent],
    [magic, magicEnergy],
  ]) {
    if (!bar) continue;
    bar.style.width = Math.max(0, Math.min(100, value)) + "%";
    if (bar.previousElementSibling)
      bar.previousElementSibling.style.width = Math.max(0, Math.min(100, value)) + "%";
  }
  updateCombatAbilityHUD();
}

function tickMenu(dt) {
  time.value += dt;
  rays.visible = false;
  heat.value = 1.25 + 0.2 * sin(time.value * 3);
  sun.intensity = 3.5;
  firelight.intensity = 210 + 40 * sin(time.value * 6);
  cold.position.copy(hero.tip);
  cold.intensity = 22;

  animate(hero, dt, 0, 0, 0.48, "", 0, 0, 0, 0);

  for (let v of vents) if (R() < dt * 16) plume(v, v.y > 2 ? 3.5 : 1.4);
  if (R() < dt * 22) {
    emit(
      new V(R() * 14 - 7, R() * 0.5, R() * 10 - 5),
      new V((R() - 0.5) * 1.4, 1.8 + R() * 2.5, (R() - 0.5) * 1.4),
      spark,
      0.075,
      2.8,
      -0.3,
    );
  }
  particles(dt);

  cam.position.set(-1.1, 1.55, 4.9);
  cam.lookAt(-0.4, 1.25, 0);
  cam.fov = 46;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  sky.position.copy(cam.position);
}

function tick(dt) {
  if (state === "menu") {
    tickMenu(dt);
    return;
  }
  if (state === "forge") {
    time.value += dt;
    updateForge(dt);
    return;
  }
  if (["map", "upgrades", "settings", "controls", "pause", "over"].includes(state)) {
    return;
  }
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  if (ending > 2.41 && ending < 2.99) dt *= 0.49;
  time.value += dt;
  rays.visible = false;
  forward.subVectors(B, H).normalize();
  right.set(-forward.z, 0, forward.x);
  let dist = H.distanceTo(B),
    speed = 0;

  if (state === "play") {
    if (entranceTimer > 0) {
      entranceTimer -= dt;
      msg.innerHTML = `<strong>${currentLevel.name.toUpperCase()}</strong>${currentLevel.environment.toUpperCase()}`;
      if (entranceTimer <= 0) msg.innerHTML = "";
    } else {
      player(dt, dist);
      speed = enemy(dt, dist);
      updateBossHazards(dt, currentLevel);
      updatePlayerProjectiles(dt, applyPlayerHit);
      if (H.distanceTo(B) < 2.24) H.copy(B).addScaledVector(forward, -2.24);
    }
  } else if (state === "finish") {
    finale(dt);
  }

  let facing = roll ? dodge : forward;
  animate(
    hero,
    dt,
    vel.length(),
    vel.dot(right) / 6,
    Math.atan2(facing.x, facing.z),
    pAct,
    pt,
    hero.lift || 0,
    sin((PI * roll) / 0.53),
    !hp ? smooth(ending) : 0,
  );
  animate(
    boss,
    dt,
    speed,
    0,
    aim,
    bAct,
    bt,
    bAct === "crash" || bAct === "charge" ? 1.04 * sin(PI * clamp((bt - 0.21) / 0.47)) : 0,
    0,
    !bhp ? smooth(ending / 2) : 0,
  );
  if (state === "play" && entranceTimer <= 0) resolve();
  environment(dt);
  camera(dt, dist);
}

enterMode("menu");
last = performance.now();
function frame(now) {
  let dt = Math.min(0.067, (now - last) / 1000);
  last = now;
  if (!["pause", "over", "map", "upgrades", "settings", "controls"].includes(state)) {
    let steps = Math.ceil(dt * 60);
    for (let i = 0; i < steps; i++) tick(dt / steps);
    render();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
