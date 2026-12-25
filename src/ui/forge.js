// Interactive 3D Sword Forge & Cinematic 10-Step Sword Evolution Sequence
const forgeGroup = group(scene, 0, -200, 0); // Isolated coordinates below arena or toggled visibility
forgeGroup.visible = false;

let forgeSwordHolder = group(forgeGroup, 0, 1.35, 0);
let forgeRuneRing1 = null;
let forgeRuneRing2 = null;
let forgeYaw = 0.4;
let forgePitch = 0.15;
let forgeDragging = false;
let forgeLastX = 0;
let forgeLastY = 0;

let forgeAnim = {
  active: false,
  timer: 0,
  duration: 4.4,
  prevDamage: 19,
  newSword: null,
  exploded: false,
  swapped: false,
};

function initForgeScene() {
  // Obsidian Smithy Floor & Backdrop
  const floor = mesh(forgeGroup, new T.CircleGeometry(10, 32), ground, 0, 0, 0);
  floor.rotation.x = -PI / 2;
  const backWall = mesh(
    forgeGroup,
    new T.CylinderGeometry(9.5, 9.5, 10, 24, 1, true, PI * 0.65, PI * 0.7),
    cliff,
    0,
    4,
    0,
  );
  backWall.material = cliff.clone();
  backWall.material.side = T.BackSide;

  // Pedestal & Magma Forge Ring
  mesh(forgeGroup, new T.CylinderGeometry(0.85, 1.15, 0.35, 16), obsidian, 0, 0.17, 0);
  mesh(forgeGroup, new T.TorusGeometry(0.92, 0.04, 8, 32), gold, 0, 0.35, 0).rotation.x = PI / 2;
  mesh(forgeGroup, new T.TorusGeometry(1.18, 0.06, 8, 32), magma, 0, 0.04, 0).rotation.x = PI / 2;

  // Smithy Pillars & Warm Forge Light
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.48;
    const px = sin(a) * 4.2;
    const pz = -cos(a) * 4.2;
    mesh(forgeGroup, box, cliff, px, 2.2, pz, 0.7, 4.4, 0.7);
    mesh(forgeGroup, new T.TorusGeometry(0.45, 0.05, 6, 16), magma, px, 0.9, pz).rotation.x = PI / 2;
  }
  add(forgeGroup, new T.PointLight(0xff7a28, 45, 10), 1.4, 2.1, 1.8);
  add(forgeGroup, new T.PointLight(0x70b8ff, 18, 8), -1.6, 2.4, 1.6);

  // Magical rune rings (shown during evolution)
  const ringMat = new T.MeshBasicMaterial({
    color: 0xffd770,
    transparent: true,
    opacity: 0.85,
  });
  forgeRuneRing1 = mesh(forgeGroup, new T.TorusGeometry(0.9, 0.018, 6, 36), ringMat, 0, 1.6, 0);
  forgeRuneRing1.rotation.x = PI / 2;
  forgeRuneRing1.visible = false;

  forgeRuneRing2 = mesh(forgeGroup, new T.TorusGeometry(0.62, 0.014, 6, 24), ringMat, 0, 1.6, 0);
  forgeRuneRing2.rotation.x = PI / 2;
  forgeRuneRing2.visible = false;

  refreshForgeSword();
}

function refreshForgeSword(level = saveData.swordLevel, enhance = saveData.swordEnhance) {
  while (forgeSwordHolder.children.length) {
    forgeSwordHolder.remove(forgeSwordHolder.children[0]);
  }
  const preview = buildSwordMesh(level, enhance);
  preview.position.set(0, -0.65, 0);
  forgeSwordHolder.add(preview);
}

function startForgeEvolution(prevDamage, newSword) {
  forgeAnim = {
    active: true,
    timer: 0,
    duration: 4.4,
    prevDamage,
    newSword,
    exploded: false,
    swapped: false,
  };
  forgeRuneRing1.visible = true;
  forgeRuneRing2.visible = true;
  sound(110, 0.9);
  renderForgeUI();
}

function skipForgeEvolution() {
  if (!forgeAnim.active) return;
  forgeAnim.active = false;
  forgeRuneRing1.visible = false;
  forgeRuneRing2.visible = false;
  refreshForgeSword(saveData.swordLevel, saveData.swordEnhance);
  renderForgeUI();
}

function updateForge(dt) {
  if (!forgeGroup.visible) return;

  if (!forgeDragging && !forgeAnim.active) {
    forgeYaw += dt * 0.55;
  }

  let camDist = 3.2;
  let camY = 1.65;
  let swordY = 1.45 + sin(time.value * 2.2) * 0.06;

  if (forgeAnim.active) {
    forgeAnim.timer += dt;
    const t = forgeAnim.timer;

    // 1. Camera moves toward blade
    camDist = mix(3.2, 2.25, smooth(t / 1.4));
    camY = mix(1.65, 1.85, smooth(t / 1.4));

    // 2. Sword levitates above forge
    swordY = 1.45 + smooth(t / 1.2) * 0.45 + sin(t * 6) * 0.03;
    forgeYaw += dt * (1.5 + t * 2.2);

    // 3. Rotating magical symbols
    forgeRuneRing1.visible = t < 3.4;
    forgeRuneRing2.visible = t < 3.4;
    forgeRuneRing1.position.y = swordY;
    forgeRuneRing2.position.y = swordY + 0.12;
    forgeRuneRing1.rotation.z += dt * 3.5;
    forgeRuneRing2.rotation.z -= dt * 5.0;
    const ringScale = t < 2.2 ? 0.6 + t * 0.35 : Math.max(0.01, 1.37 - (t - 2.2) * 1.1);
    forgeRuneRing1.scale.setScalar(ringScale);
    forgeRuneRing2.scale.setScalar(ringScale * 0.85);

    // 4. Pull glowing soul particles into the sword
    if (t < 2.15) {
      for (let i = 0; i < 3; i++) {
        const a = R() * tau;
        const p = new V(sin(a) * 1.9, -200 + swordY + (R() - 0.5) * 1.4, cos(a) * 1.9);
        const v = new V(0, -200 + swordY, 0).sub(p).multiplyScalar(2.8);
        emit(p, v, [5, 3.6, 0.8], 0.14, 0.38, 0);
      }
    }

    // 5 & 6. Controlled magical explosion + reveal upgraded sword
    if (t >= 2.2 && !forgeAnim.exploded) {
      forgeAnim.exploded = true;
      forgeAnim.swapped = true;
      refreshForgeSword(forgeAnim.newSword.level, forgeAnim.newSword.enhance);
      explode(new V(0, -200 + swordY, 0), true);
      sound(65, 1.1);
      renderForgeUI();
    }

    if (t >= forgeAnim.duration) {
      skipForgeEvolution();
    }
  } else {
    // Ambient forge sparks & fire
    if (R() < dt * 16) {
      emit(
        new V((R() - 0.5) * 1.4, -200 + 0.35, (R() - 0.5) * 1.4),
        new V((R() - 0.5) * 0.8, 1.5 + R() * 1.8, (R() - 0.5) * 0.8),
        [5, 2, 0.3],
        0.07,
        1.1,
        -0.4,
      );
    }
  }

  forgeSwordHolder.position.y = swordY;
  forgeSwordHolder.rotation.set(forgePitch, forgeYaw, 0);

  // Position camera in forge space
  cam.position.set(0, -200 + camY, camDist);
  cam.lookAt(0, -200 + 1.45, 0);
  cam.fov = 48;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  sky.position.copy(cam.position);
  particles(dt);
}

initForgeScene();
