function distort(g, amount) {
  let a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      s =
        1 +
        amount *
          (sin(x * 7 + y * 3) * cos(z * 9 - y * 4) +
            0.34 * sin(z * 17 + x * 15));
    a.setXYZ(i, x * s, y * s, z * s);
  }
  g.computeVertexNormals();
  return g;
}
const crag = distort(new T.IcosahedronGeometry(1, 2), 0.34);
function batch(g, m, list, shadow = false) {
  let obj = add(scene, new T.InstancedMesh(g, m, list.length)),
    tmp = new T.Object3D();
  list.forEach(([x, y, z, w, h, d, a, b, c], i) => {
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    tmp.rotation.set(a || 0, b || 0, c || 0);
    tmp.updateMatrix();
    obj.setMatrixAt(i, tmp.matrix);
  });
  obj.castShadow = shadow;
  obj.receiveShadow = true;
}
const floorGeo = new T.PlaneGeometry(52, 52, 140, 140),
  verts = floorGeo.attributes.position;
for (let i = 0; i < verts.count; i++) verts.setZ(i, R() * 0.051 - 0.041);
const floorMesh = mesh(scene, floorGeo, ground, 0, 0, 0);
floorMesh.rotation.x = -PI / 2;
floorMesh.receiveShadow = true;
const magma = shader(`vec2 p=vec2(w.x+.61*w.z,w.y*.42+w.z*.31+t*.62);
float n=cloud(p*1.5+cloud(p*.66));vec3 col=mix(vec3(.14,.032,.04),vec3(2.4,.94,.18),smoothstep(.34,.69,n));col.g*=n*1.36;`);
const stones = [],
  pillars = [],
  rubble = [],
  walls = [],
  vents = [];
for (let i = 0; i < 1100; i++) {
  let a = i * 2.4,
    r = R() * 19,
    s = 0.025 + R() ** 4 * (r < 14 ? 0.12 : 1.3);
  stones.push([
    r * sin(a),
    -0.04,
    r * cos(a),
    s,
    s * 0.58,
    s * 0.82,
    R(),
    a,
    0,
  ]);
}
for (let i = 0; i < 520; i++) {
  let a = R() * tau,
    r = 31 + R() * 41,
    h =
      (3 + 12 * R() + 5 * sin(a * 7) + 5 * cos(a * 11)) *
      (cos(a) < -0.78 ? 0.29 : 1);
  pillars.push([
    r * sin(a),
    0,
    r * cos(a),
    2 + R() * 4,
    Math.max(3, h),
    3 + R() * 4,
    0.12,
    a,
    R() * 0.6 - 0.3,
  ]);
}
for (let i = 0; i < 18; i++) {
  let a = (i * tau) / 18,
    r = 18 + R() * 5,
    x = sin(a) * r,
    z = cos(a) * r;
  if (i % 3 === 0) {
    vents.push(new V(x, 0, z));
    continue;
  }
  walls.push(new V(x, 0, z));
  for (let j = 0, n = 3 + R() * 12; j < n; j++)
    rubble.push([
      x,
      0.33 + j * 0.64,
      z,
      1.56 - j * 0.035,
      0.66,
      1.49 - j * 0.029,
      0,
      a + R() * 0.15,
      0,
    ]);
  for (let j = 0; j < 14; j++)
    stones.push([
      x + R() * 6 - 3,
      0,
      z + R() * 6 - 3,
      1,
      1.6 * R(),
      1,
      R(),
      R(),
      R(),
    ]);
}
batch(distort(new T.IcosahedronGeometry(1, 1), 0.25), cliff, stones, false);
batch(crag, cliff, pillars);
batch(distort(new T.BoxGeometry(1, 1, 1, 5, 5, 5), 0.11), cliff, rubble, true);
function river(points, width, m = magma, parent = scene) {
  let path = new T.CatmullRomCurve3(points);
  return mesh(
    parent,
    new T.TubeGeometry(path, points.length * 3, width, 6),
    m,
    0,
    0,
    0,
  );
}
for (let i = 0; i < 46; i++) {
  let a = R() * tau,
    pts = [];
  for (let j = 0; j < 23; j++) {
    let r = 19 - j * (i < 10 ? 0.59 : 0.23),
      k = a + sin(j) * 0.009 + R() * 0.015;
    pts.push(new V(r * sin(k), -0.013, r * cos(k)));
  }
  river(pts, i < 10 ? 0.026 : 0.095);
}
mesh(
  scene,
  new T.TorusGeometry(16.7, 0.53, 9, 150),
  magma,
  0,
  -0.27,
  0,
).rotation.x = PI / 2;
// Build the caldera and its runoff from the same polar height field.
const volcano = group(scene, -13, 0, -51),
  mount = new T.CylinderGeometry(2, 28, 23, 160, 65, 1, true),
  mv = mount.attributes.position;
function radius(a, u) {
  return (
    2 +
    26 * u ** 1.48 +
    (1.1 * sin(11 * a + u * 4) +
      0.6 * sin(28 * a + u * 6) +
      0.28 * sin(61 * a)) *
      Math.sqrt(u)
  );
}
for (let i = 0; i < mv.count; i++) {
  let a = Math.atan2(mv.getX(i), mv.getZ(i)),
    u = 0.5 - mv.getY(i) / 23,
    r = radius(a, u);
  mv.setXYZ(i, sin(a) * r, 22 - u * 23, cos(a) * r);
}
mount.computeVertexNormals();
mesh(volcano, mount, cliff, 0, 0, 0);
for (let j = 0; j < 26; j++) {
  let pts = [];
  for (let i = 0; i < 46; i++) {
    let u = i / 45,
      a = j * 0.25 + sin(i * 0.5 + j) * 0.027,
      r = radius(a, u) + 0.08;
    pts.push(new V(sin(a) * r, 22 - u * 23, cos(a) * r));
  }
  river(pts, 0.055 + R() * 0.26, magma, volcano);
}
vents.push(new V(-13, 22, -51));
const firelight = add(scene, new T.PointLight(0xff5a19, 150, 22), -6, 3, -13);

const levelPropsGroup = group(scene);
function buildLevelScenery(lvl) {
  while (levelPropsGroup.children.length) {
    levelPropsGroup.remove(levelPropsGroup.children[0]);
  }
  if (!lvl) return;
  const id = lvl.id;
  volcano.visible = id !== 7 && id !== 6; // Hide volcano in Frozen Citadel & Dark Abyss

  const accent = new T.MeshBasicMaterial({ color: lvl.envTheme.fireColor });
  const darkStone = new T.MeshStandardMaterial({
    color: lvl.envTheme.cliffColor,
    roughness: 0.65,
    metalness: id === 4 || id === 8 ? 0.45 : 0.15,
    flatShading: true,
  });
  const iceCrystalMat = new T.MeshStandardMaterial({
    color: 0x6dd5ff,
    emissive: 0x165b8c,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.25,
    flatShading: true,
  });

  if (id === 2) {
    // Burning Ruins: Broken temple arches & flaming braziers
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + 0.3;
      const r = 15.5;
      const px = sin(a) * r, pz = cos(a) * r;
      mesh(levelPropsGroup, box, darkStone, px, 2.1, pz, 1.1, 4.2, 1.1).rotation.y = a;
      mesh(levelPropsGroup, new T.TorusGeometry(0.55, 0.08, 6, 14), accent, px, 4.3, pz).rotation.x = PI / 2;
    }
  } else if (id === 3) {
    // Lava Canyon: Towering jagged canyon spires
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10;
      const r = 17.5 + (i % 2) * 2.5;
      const h = 7 + (i % 3) * 3;
      const spire = mesh(levelPropsGroup, cone, darkStone, sin(a) * r, h * 0.45, cos(a) * r, 2.2, h, 2.2);
      spire.rotation.z = (i % 2 ? 0.12 : -0.12);
    }
  } else if (id === 4) {
    // Fallen Kingdom: Gothic battlements & shattered arches
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      const r = 16;
      const px = sin(a) * r, pz = cos(a) * r;
      mesh(levelPropsGroup, box, darkStone, px, 2.8, pz, 1.2, 5.6, 1.2).rotation.y = a;
      if (i % 2 === 0) {
        mesh(levelPropsGroup, box, darkStone, px, 5.8, pz, 3.2, 0.7, 1.1).rotation.y = a;
      }
    }
  } else if (id === 5) {
    // Volcanic Fortress: Obsidian ramparts & flame towers
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8 + 0.2;
      const r = 16.5;
      const px = sin(a) * r, pz = cos(a) * r;
      mesh(levelPropsGroup, new T.CylinderGeometry(0.9, 1.3, 6.5, 6), darkStone, px, 3.2, pz);
      mesh(levelPropsGroup, cone, accent, px, 7.0, pz, 0.7, 1.6, 0.7);
    }
  } else if (id === 6) {
    // Dark Abyss: Floating tilted void crystal monoliths
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      const r = 15 + (i % 3) * 2.2;
      const m = mesh(levelPropsGroup, new T.OctahedronGeometry(1.4, 0), darkStone, sin(a) * r, 3.5 + (i % 3) * 1.4, cos(a) * r, 1, 2.8, 1);
      m.rotation.set(0.25, a, 0.2);
      mesh(levelPropsGroup, new T.OctahedronGeometry(0.5, 0), accent, sin(a) * r, 1.1, cos(a) * r, 0.6, 1.2, 0.6);
    }
  } else if (id === 7) {
    // Frozen Citadel: Jagged glacial crystal spires
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14;
      const r = 14.5 + (i % 3) * 2.5;
      const h = 5 + (i % 4) * 2.2;
      const sp = mesh(levelPropsGroup, cone, iceCrystalMat, sin(a) * r, h * 0.45, cos(a) * r, 1.3, h, 1.3);
      sp.rotation.set(0.14 * sin(i), a, 0.14 * cos(i));
    }
  } else if (id === 8) {
    // Storm Temple: Tall columns crowned with glowing thunder rings
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      const r = 15.8;
      const px = sin(a) * r, pz = cos(a) * r;
      mesh(levelPropsGroup, new T.CylinderGeometry(0.75, 0.9, 7, 10), darkStone, px, 3.5, pz);
      mesh(levelPropsGroup, new T.TorusGeometry(1.1, 0.09, 6, 20), accent, px, 7.4, pz).rotation.x = 0.4;
    }
  } else if (id === 9) {
    // Realm of Souls: Ethereal soul obelisks
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10;
      const r = 15.2;
      const px = sin(a) * r, pz = cos(a) * r;
      mesh(levelPropsGroup, box, darkStone, px, 2.6, pz, 0.85, 5.2, 0.85).rotation.y = a;
      mesh(levelPropsGroup, new T.OctahedronGeometry(0.55, 0), accent, px, 5.9, pz);
    }
  } else if (id === 10) {
    // Gates of Hell: Massive twin horned Hellgate monoliths + infernal braziers
    for (let s of [-1, 1]) {
      mesh(levelPropsGroup, box, darkStone, s * 6.5, 6.5, -17, 2.6, 13, 2.6);
      mesh(levelPropsGroup, cone, accent, s * 6.5, 14.2, -17, 1.3, 3.2, 1.3);
      mesh(levelPropsGroup, box, darkStone, s * 4.5, 11.5, -17, 4.2, 1.6, 2.0);
    }
    mesh(levelPropsGroup, new T.TorusGeometry(3.2, 0.22, 8, 28), accent, 0, 10.5, -17);
  }
}
