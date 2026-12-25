// Multi-Phase Boss AI, Distinct Boss Models, Hazards, Projectiles & Transformations
let bossPhase = 0;
let bossSlowTimer = 0;
let bossBlocking = false;
let bossHazards = []; // { type, p, v, radius, timer, maxTimer, dmg, color, hit }
let bossClones = [];  // { p, v, life, dmg, color }
let entranceTimer = 0;

function resetBossAI(levelCfg) {
  bossPhase = 0;
  bossSlowTimer = 0;
  bossBlocking = false;
  bossHazards = [];
  bossClones = [];
  entranceTimer = levelCfg && levelCfg.cinematicEntrance ? 2.1 : 0;
  if (levelCfg) {
    applyBossAppearance(levelCfg, 0);
  }
}

function clearNodeMeshes(node) {
  for (let i = node.children.length - 1; i >= 0; i--) {
    const ch = node.children[i];
    if (ch.isMesh || (ch.isGroup && !ch.isBone)) {
      node.remove(ch);
    }
  }
}

function makeElementalShader(hexColor, intensity = 1.0) {
  const c = new T.Color(hexColor);
  const r = (c.r * intensity).toFixed(3);
  const g = (c.g * intensity).toFixed(3);
  const b = (c.b * intensity).toFixed(3);
  return shader(`
vec2 p=vec2(w.x+w.z*.73,w.y+w.z*.39)*1.7;float n=cloud(p*2.+vec2(0.,-t*.28));
float a=cracks(p+n*.53);
vec3 normal=normalize(cross(dFdx(w),dFdy(w)));
float rim=pow(1.-abs(dot(normal,d)),3.);
vec3 elem=vec3(${r},${g},${b});
vec3 col=vec3(.07,.04,.06)+vec3(.16,.14,.18)*max(0.,normal.y)*n+rim*elem*.35;
col+=elem*h*(exp(-a*21.)*2.2+1.1*smoothstep(.58,.82,n))*smoothstep(.29,.65,n);`);
}

function applyBossAppearance(levelCfg, phaseIdx) {
  if (typeof boss === "undefined" || !boss || !boss.root) return;
  const st = levelCfg.bossStyle;
  const isP2 = phaseIdx >= 1;
  const isP3 = phaseIdx >= 2;

  // Determine phase-specific colors for Emperor & Empowered bosses
  let bodyCol = st.bodyColor;
  let armorCol = st.armorColor;
  let accentCol = st.accentColor;
  let weaponStyle = st.weaponStyle;

  if (levelCfg.isEmperor) {
    if (phaseIdx === 1) {
      bodyCol = 0x7b2cbf;
      armorCol = 0x161224;
      accentCol = 0x66e0ff;
      weaponStyle = "runeblade";
    } else if (phaseIdx >= 2) {
      bodyCol = 0xff2200;
      armorCol = 0x1a0814;
      accentCol = 0xffd700;
      weaponStyle = "emperor";
    }
  } else if (isP2) {
    accentCol = isP3 ? 0xffffff : st.accentColor;
  }

  const bodyMat =
    levelCfg.id === 1 && phaseIdx === 0
      ? lava
      : makeElementalShader(bodyCol, 1.0 + phaseIdx * 0.25);

  const armorMat =
    st.silhouette === "titan" || st.silhouette === "colossus"
      ? obsidian
      : new T.MeshStandardMaterial({
          color: armorCol,
          metalness: st.silhouette === "knight" || st.silhouette === "deity" ? 0.78 : 0.42,
          roughness: 0.38,
          flatShading: true,
        });
  const accentMat = new T.MeshBasicMaterial({ color: accentCol });

  // Scale boss according to level & phase
  const scaleMult = st.scale * (1 + phaseIdx * 0.04);
  boss.root.scale.setScalar(scaleMult);

  // Clear existing meshes on bones
  [boss.torso, boss.hips, boss.head].forEach(clearNodeMeshes);
  boss.arms.forEach((a) => {
    clearNodeMeshes(a.arm);
    clearNodeMeshes(a.elbow);
    clearNodeMeshes(a.hand);
  });
  boss.legs.forEach((l) => {
    clearNodeMeshes(l.thigh);
    clearNodeMeshes(l.shin);
    clearNodeMeshes(l.foot);
  });
  clearNodeMeshes(boss.blade);

  const wMult =
    st.silhouette === "colossus"
      ? 1.28
      : st.silhouette === "beast"
        ? 1.15
        : st.silhouette === "assassin" || st.silhouette === "knight"
          ? 0.86
          : 1.0;

  function bossChunk(p, x, y, z, w, h, d, m = bodyMat) {
    const o = mesh(p, coal, m, x, y, z, w, h, d);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      mesh(
        p,
        coal,
        armorMat,
        x + sin(a) * w * 0.76,
        y + h * ((i / 5 - 0.5) * 1.1),
        z + cos(a) * d * 0.78,
        w * 0.46,
        h * 0.44,
        d * 0.46,
      ).rotation.set(i * 0.4, a, i * 0.3);
    }
    return o;
  }

  // Torso, Hips, Head
  bossChunk(boss.torso, 0, 0.32, 0, 0.43 * wMult, 0.42, 0.25 * wMult);
  bossChunk(boss.hips, 0, 0, 0, 0.31 * wMult, 0.22, 0.24 * wMult);
  bossChunk(boss.head, 0, 0, 0.06, 0.17, 0.19, 0.17);
  mesh(boss.torso, coal, accentMat, 0, 0.41, 0.29, 0.11 * wMult, 0.14, 0.07);

  // Emperor / Major Boss back spires or wings in Phase 2/3
  if (levelCfg.isEmperor && phaseIdx >= 1) {
    for (let s of [-1, 1]) {
      for (let k = 0; k < (phaseIdx >= 2 ? 4 : 2); k++) {
        const wing = mesh(
          boss.torso,
          spikeGeo,
          k % 2 ? accentMat : armorMat,
          s * (0.28 + k * 0.14),
          0.55 + k * 0.12,
          -0.25,
          0.16,
          0.65 + k * 0.15,
          0.1,
        );
        wing.rotation.z = -s * (0.55 + k * 0.18);
        wing.rotation.x = -0.35;
      }
    }
  }

  // Limbs & Horns
  for (let l of boss.legs) {
    bossChunk(l.thigh, 0, -0.18, 0, 0.17 * wMult, 0.29, 0.17 * wMult);
    bossChunk(l.shin, 0, -0.15, 0, 0.16 * wMult, 0.26, 0.16 * wMult);
    bossChunk(l.foot, 0, 0.02, 0.07, 0.16 * wMult, 0.1, 0.23);
  }

  for (let a of boss.arms) {
    const s = a.s;
    bossChunk(a.arm, 0, -0.06, 0, 0.21 * wMult, 0.25, 0.2 * wMult);
    bossChunk(a.elbow, 0, -0.14, 0, 0.17 * wMult, 0.22, 0.16 * wMult);
    bossChunk(a.hand, 0, 0, 0, 0.16, 0.15, 0.15);
    bossChunk(boss.torso, s * 0.25 * wMult, 0.42, 0.16, 0.24 * wMult, 0.17, 0.14);

    // Eyes
    mesh(boss.head, coal, accentMat, s * 0.08, 0.045, 0.25, 0.052, 0.015, 0.022).rotation.z =
      s * 0.38;

    // Distinct Horns
    const hornBase = group(boss.head, s * 0.13, 0.09, -0.02);
    if (st.hornStyle === "halo" || st.hornStyle === "emperor") {
      mesh(hornBase, spikeGeo, accentMat, s * 0.06, 0.16, 0, 0.18, 0.38, 0.18).rotation.z =
        -s * 0.35;
      if (s === 1) {
        const halo = mesh(
          boss.head,
          new T.TorusGeometry(0.32, 0.016, 6, 24),
          accentMat,
          0,
          0.26,
          -0.06,
        );
        halo.rotation.x = 0.25;
      }
    } else if (st.hornStyle === "crown" || st.hornStyle === "icicle") {
      for (let i = 0; i < 3; i++) {
        mesh(
          hornBase,
          spikeGeo,
          i === 1 ? accentMat : armorMat,
          s * i * 0.04,
          0.12 + i * 0.05,
          0,
          0.14,
          0.28 + i * 0.08,
          0.14,
        ).rotation.z = -s * (0.2 + i * 0.22);
      }
    } else {
      const segs = st.hornStyle === "crescent" ? 6 : 5;
      let h = hornBase;
      for (let i = 0; i < segs; i++) {
        h.rotation.z = s * (i === 0 ? -1.1 : 0.3);
        mesh(
          h,
          new T.CylinderGeometry(0.06 - 0.008 * i, 0.075 - 0.008 * i, 0.09, 7),
          i === segs - 1 && isP2 ? accentMat : armorMat,
          0,
          0.045,
          0,
        );
        h = group(h, 0, 0.08, 0);
      }
    }

    // Dravok Infernal Shield on offhand
    if (st.silhouette === "knight" && s === 1) {
      mesh(a.elbow, box, armorMat, 0.12, -0.1, 0.08, 0.05, 0.55, 0.38);
      mesh(a.elbow, box, accentMat, 0.14, -0.1, 0.08, 0.02, 0.38, 0.22);
    }
  }

  // Distinct Boss Weapons
  const bNode = boss.blade;
  shell(bNode, leather, [
    [-0.29, 0.032, 0.032],
    [0.16, 0.032, 0.032],
  ]);
  if (weaponStyle === "maul") {
    mesh(bNode, new T.CylinderGeometry(0.035, 0.035, 1.55, 8), armorMat, 0, 0.85, 0);
    mesh(bNode, box, armorMat, 0, 1.48, 0, 0.44, 0.32, 0.32);
    mesh(bNode, box, accentMat, 0, 1.48, 0, 0.47, 0.12, 0.12);
  } else if (weaponStyle === "scythe") {
    mesh(bNode, new T.CylinderGeometry(0.028, 0.028, 1.7, 8), armorMat, 0, 0.85, 0);
    river(
      [
        new V(0, 1.62, 0),
        new V(0.32, 1.68, 0),
        new V(0.58, 1.45, 0),
        new V(0.68, 1.12, 0),
      ],
      0.048,
      accentMat,
      bNode,
    );
  } else if (weaponStyle === "spear" || weaponStyle === "halberd") {
    mesh(bNode, new T.CylinderGeometry(0.028, 0.028, 1.85, 8), armorMat, 0, 0.9, 0);
    mesh(bNode, cone, accentMat, 0, 1.92, 0, 0.12, 0.42, 0.08);
    if (weaponStyle === "halberd") {
      mesh(bNode, box, armorMat, 0.14, 1.58, 0, 0.24, 0.32, 0.04);
    }
  } else {
    // Greatsword / Cleaver / Flamberge / Emperor
    const bw = weaponStyle === "cleaver" ? 0.24 : weaponStyle === "emperor" ? 0.2 : 0.165;
    shell(
      bNode,
      bodyMat,
      [
        [0.12, bw, 0.038],
        [0.32, bw * 1.35, 0.052],
        [1.48, bw * 0.72, 0.034],
        [1.82, 0, 0],
      ],
      4,
    );
    for (let k of [-1, 1]) {
      river(
        [
          new V(k * bw, 0.16, 0),
          new V(k * bw * 1.35, 0.32, 0),
          new V(k * bw * 0.72, 1.48, 0),
          new V(0, 1.82, 0),
        ],
        0.035,
        accentMat,
        bNode,
      );
    }
  }

  // Update boss trail & point light color
  if (boss.trailMat) {
    const c = new T.Color(accentCol);
    boss.trailMat.uniforms.tone.value.set(c.r * 4.2, c.g * 4.2, c.b * 4.2);
  }
  if (typeof burn !== "undefined") {
    burn.color.setHex(accentCol);
  }

  boss.root.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
}

function getBossAttackSpan(name, levelCfg, phaseIdx) {
  const base =
    {
      rage: 2.05,
      sweep: 1.42,
      return: 1.04,
      slam: 1.68,
      crash: 2.02,
      vent: 1.64,
      fireball: 1.35,
      charge: 1.55,
      quake: 1.75,
      boulder: 1.45,
      block: 1.55,
      meteor: 1.85,
      eruption: 1.65,
      teleport: 1.2,
      clones: 1.5,
      icespikes: 1.6,
      frostnova: 1.65,
      lightning: 1.55,
      shockwave: 1.65,
      drain: 1.75,
      summon: 1.6,
    }[name] || 1.45;

  const phaseSpeed = 1 - phaseIdx * 0.1;
  const lvlSpeed = Math.max(0.76, 1 - (levelCfg.id - 1) * 0.02);
  const ngSpeed = levelCfg.speedBonus ? 1 / levelCfg.speedBonus : 1;
  const slowMult = bossSlowTimer > 0 ? 1.28 : 1;
  return base * phaseSpeed * lvlSpeed * ngSpeed * slowMult;
}

function chooseBossQueue(levelCfg, phaseIdx, dist, cycleIdx) {
  const id = levelCfg.id;
  const rageOn = phaseIdx >= 1;

  if (dist > 8.2) {
    if (id === 2) return [cycleIdx % 2 ? "fireball" : "charge"];
    if (id === 3) return [cycleIdx % 2 ? "boulder" : "quake"];
    if (id === 4) return ["crash"];
    if (id === 5) return [cycleIdx % 2 ? "meteor" : "eruption"];
    if (id === 6) return ["teleport"];
    if (id === 7) return ["icespikes"];
    if (id === 8) return ["lightning"];
    if (id === 9) return [cycleIdx % 2 ? "summon" : "drain"];
    if (id === 10) {
      if (phaseIdx === 0) return ["meteor"];
      if (phaseIdx === 1) return [cycleIdx % 2 ? "lightning" : "teleport"];
      return [cycleIdx % 2 ? "meteor" : "lightning"];
    }
    return [cycleIdx % 2 ? "vent" : "crash"];
  }

  const pools = {
    1: [["sweep"], ["slam"], ["sweep", "return", "slam"], ["crash"], ["vent"], ["return", "sweep", "crash"]],
    2: [["sweep"], ["charge"], ["fireball", "sweep"], ["slam"], ["sweep", "return", "charge"]],
    3: [["slam"], ["quake"], ["boulder", "slam"], ["sweep", "quake"], ["crash"]],
    4: [["sweep", "return", "slam"], ["block", "sweep"], ["sweep", "return", "sweep"], ["crash"], ["slam"]],
    5: [["sweep", "slam"], ["eruption"], ["meteor", "crash"], ["sweep", "return", "eruption"]],
    6: [["teleport", "sweep"], ["clones"], ["sweep", "return", "slam"], ["teleport", "return", "crash"]],
    7: [["icespikes"], ["frostnova", "sweep"], ["sweep", "return", "slam"], ["icespikes", "crash"]],
    8: [["lightning", "sweep"], ["shockwave"], ["sweep", "return", "lightning"], ["crash", "shockwave"]],
    9: [["drain"], ["summon", "sweep"], ["sweep", "return", "slam"], ["drain", "crash"]],
    10:
      phaseIdx === 0
        ? [["sweep", "return", "slam"], ["eruption"], ["meteor", "crash"]]
        : phaseIdx === 1
          ? [["teleport", "sweep"], ["lightning", "shockwave"], ["clones", "return", "slam"]]
          : [["meteor", "lightning"], ["teleport", "sweep", "return"], ["shockwave", "eruption", "crash"]],
  };

  const list = pools[id] || pools[1];
  return [...list[cycleIdx % (rageOn ? list.length : Math.max(1, list.length - 1))]];
}

function spawnBossHazard(type, pos, velVec, radius, delay, dmg, color) {
  bossHazards.push({
    type,
    p: pos.clone(),
    v: velVec ? velVec.clone() : new V(),
    radius,
    timer: delay,
    maxTimer: delay,
    dmg,
    color,
    hit: false,
  });
}

function executeBossSpecial(bActName, levelCfg) {
  const light = levelCfg.lightDmg;
  const heavy = levelCfg.heavyDmg;
  const dirToHero = H.clone().sub(B).setY(0).normalize();

  if (bActName === "fireball") {
    spawnBossHazard(
      "projectile",
      B.clone().setY(2.0).addScaledVector(dirToHero, 1.8),
      dirToHero.multiplyScalar(15.5),
      1.35,
      1.8,
      light,
      [5, 1.8, 0.2],
    );
  } else if (bActName === "boulder") {
    spawnBossHazard(
      "projectile",
      B.clone().setY(2.4).addScaledVector(dirToHero, 1.8),
      dirToHero.multiplyScalar(13.5),
      1.7,
      2.0,
      heavy,
      [3.2, 2.1, 1.2],
    );
  } else if (bActName === "quake" || bActName === "shockwave" || bActName === "frostnova") {
    const col =
      bActName === "frostnova"
        ? [0.6, 3.0, 5.0]
        : bActName === "shockwave"
          ? [4.5, 4.2, 0.8]
          : [4.2, 2.0, 0.5];
    explode(B.clone().setY(0.2), true);
    if (H.distanceTo(B) < 6.8) {
      hurt(heavy);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * tau;
      emit(B.clone().setY(0.3), new V(sin(a) * 8, 1.5, cos(a) * 8), col, 0.3, 0.45, 2);
    }
  } else if (bActName === "meteor") {
    for (let m = 0; m < 3; m++) {
      const target = H.clone().add(new V((R() - 0.5) * 6, 0, (R() - 0.5) * 6));
      target.clampLength(0, 14);
      spawnBossHazard("zone", target, null, 2.6, 0.85 + m * 0.22, heavy, [5, 1.6, 0.2]);
    }
  } else if (bActName === "eruption") {
    for (let m = 0; m < 4; m++) {
      const target = H.clone().add(new V((R() - 0.5) * 8, 0, (R() - 0.5) * 8));
      target.clampLength(0, 14);
      spawnBossHazard("zone", target, null, 2.3, 0.75 + m * 0.15, light, [5, 1.2, 0.15]);
    }
  } else if (bActName === "teleport") {
    for (let i = 0; i < 20; i++) {
      emit(B.clone().setY(2), new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(5), [2.5, 0.7, 5], 0.3, 0.4, 0);
    }
    const flank = H.clone().addScaledVector(forward, 3.6);
    flank.clampLength(0, 12.5);
    B.copy(flank);
    aim = Math.atan2(H.x - B.x, H.z - B.z);
    for (let i = 0; i < 20; i++) {
      emit(B.clone().setY(2), new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(5), [2.5, 0.7, 5], 0.3, 0.4, 0);
    }
  } else if (bActName === "clones") {
    for (let s of [-1, 1]) {
      const start = B.clone().addScaledVector(right, s * 3.5).setY(1.5);
      const v = H.clone().setY(1.5).sub(start).normalize().multiplyScalar(11);
      bossClones.push({ p: start, v, life: 1.9, dmg: light, color: [2.6, 0.6, 4.8] });
    }
  } else if (bActName === "icespikes") {
    for (let k = 1; k <= 4; k++) {
      const p = B.clone().addScaledVector(dirToHero, k * 2.8);
      p.clampLength(0, 14.5);
      spawnBossHazard("zone", p, null, 2.0, 0.55 + k * 0.14, light, [0.5, 2.8, 5]);
    }
  } else if (bActName === "lightning") {
    for (let m = 0; m < 2; m++) {
      const target = H.clone().add(new V((R() - 0.5) * 3.5, 0, (R() - 0.5) * 3.5));
      target.clampLength(0, 14);
      spawnBossHazard("zone", target, null, 2.4, 0.75 + m * 0.25, heavy, [4.8, 4.4, 0.8]);
    }
  } else if (bActName === "drain") {
    const drainPos = H.clone();
    spawnBossHazard("drain", drainPos, null, 3.2, 0.9, light, [0.5, 4.5, 2.5]);
  } else if (bActName === "summon") {
    for (let s of [-1, 1]) {
      const start = B.clone().addScaledVector(right, s * 4).setY(1.4);
      const v = H.clone().setY(1.4).sub(start).normalize().multiplyScalar(6.5);
      bossClones.push({ p: start, v, life: 3.2, dmg: Math.round(light * 0.75), color: [0.5, 4.5, 2.6], homing: true });
    }
  }
}

function updateBossHazards(dt, levelCfg) {
  for (let i = bossHazards.length - 1; i >= 0; i--) {
    const hz = bossHazards[i];
    hz.timer -= dt;

    if (hz.type === "projectile") {
      hz.p.addScaledVector(hz.v, dt);
      emit(hz.p, new V(0, 0.4, 0), hz.color, 0.45, 0.22, 0);
      if (hz.p.distanceTo(H.clone().setY(1.2)) < hz.radius + 0.5) {
        hurt(hz.dmg);
        explode(hz.p, false);
        bossHazards.splice(i, 1);
        continue;
      }
      if (hz.timer <= 0) {
        bossHazards.splice(i, 1);
      }
    } else if (hz.type === "zone" || hz.type === "drain") {
      // Ground telegraph ring particles
      for (let k = 0; k < 2; k++) {
        const a = R() * tau;
        emit(
          hz.p.clone().add(new V(sin(a) * hz.radius * 0.85, 0.15, cos(a) * hz.radius * 0.85)),
          new V(0, 1.4, 0),
          hz.color,
          0.22,
          0.2,
          0,
        );
      }
      if (hz.timer <= 0) {
        explode(hz.p.clone().setY(0.2), true);
        sound(48, 0.7);
        if (H.distanceTo(hz.p) < hz.radius) {
          hurt(hz.dmg);
          if (hz.type === "drain" && bhp > 0) {
            bhp = Math.min(levelCfg.hp, bhp + Math.round(levelCfg.hp * 0.04));
          }
        }
        bossHazards.splice(i, 1);
      }
    }
  }

  for (let i = bossClones.length - 1; i >= 0; i--) {
    const cl = bossClones[i];
    cl.life -= dt;
    if (cl.homing) {
      const desired = H.clone().setY(1.3).sub(cl.p).normalize().multiplyScalar(6.5);
      cl.v.lerp(desired, dt * 2.5);
    }
    cl.p.addScaledVector(cl.v, dt);
    emit(cl.p, new V(0, 1.2, 0), cl.color, 0.55, 0.2, 0);
    if (cl.p.distanceTo(H.clone().setY(1.2)) < 1.35) {
      hurt(cl.dmg);
      explode(cl.p, false);
      bossClones.splice(i, 1);
      continue;
    }
    // Player can slash clones/wisps out of the air
    if (hero.active && cl.p.distanceTo(hero.tip) < 2.1) {
      explode(cl.p, false);
      bossClones.splice(i, 1);
      continue;
    }
    if (cl.life <= 0) {
      bossClones.splice(i, 1);
    }
  }
}
