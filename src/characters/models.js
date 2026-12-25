// Cross sections [height, half width, half depth, offset] form fitted armor shells.
function shell(p, m, rows, n = 24) {
  const pos = [],
    uv = [],
    idx = [];
  rows.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i <= n; i++) {
      let a = (i * tau) / n,
        k = pos.length / 3;
      pos.push(w * sin(a), y, z + d * cos(a));
      uv.push(i / n, j / (rows.length - 1));
      if (j * i) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
    }
  });
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(p, g, m, 0, 0, 0);
}
function bone(p, x, y, z) {
  return add(p, new T.Bone(), x, y, z);
}
const leather = mat(0x331918),
  obsidian = pbr("rock_face_03", 1, 0x3c343e, 0.24);
const coal = distort(new T.IcosahedronGeometry(1, 1), 0.24);
const spikeGeo = distort(new T.CylinderGeometry(0.005, 0.11, 1, 9, 6), 0.09);
function fighter(big) {
  const root = group(scene),
    hips = bone(root, 0, 0.96, 0),
    torso = bone(hips, 0, 0.06, 0),
    head = bone(torso, 0, 0.74, 0.085),
    arms = [],
    legs = [];
  root.scale.setScalar(big ? 3.95 : 1);
  function chunk(p, x, y, z, w, h, d) {
    let o = mesh(p, coal, lava, x, y, z, w, h, d);
    for (let i = 0; i < 11; i++) {
      let a = i * 2.4,
        s = 0.3 + 0.34 * R(),
        v = (i / 10 - 0.5) * 1.39;
      mesh(
        p,
        coal,
        obsidian,
        x + sin(a) * w * 0.79,
        y + h * v,
        z + cos(a) * d * 0.81,
        w * s * 0.83,
        h * s * 0.81,
        d * s * 0.83,
      ).rotation.set(R(), a, R());
    }
    return o;
  }
  let cape, blade;
  if (big) {
    chunk(torso, 0, 0.32, 0, 0.43, 0.415, 0.25);
    chunk(hips, 0, 0, 0, 0.31, 0.224, 0.24);
    chunk(head, 0, 0, 0.06, 0.17, 0.191, 0.173);
    mesh(head, coal, black, 0, -0.042, 0.245, 0.132, 0.052, 0.044);
    mesh(torso, coal, magma, 0, 0.411, 0.307, 0.105, 0.139, 0.071);
  } else {
    shell(torso, plate, [
      [-0.06, 0.194, 0.14],
      [0.14, 0.17, 0.126],
      [0.39, 0.276, 0.192],
      [0.495, 0.26, 0.145],
      [0.57, 0.123, 0.118],
      [0.575, 0, 0],
    ]);
    shell(head, plate, [
      [-0.165, 0.091, 0.139, 0.026],
      [-0.086, 0.127, 0.152],
      [0.072, 0.141, 0.151],
      [0.145, 0.104, 0.111],
      [0.184, 0.034, 0.042],
      [0.19, 0, 0],
    ]);
    shell(head, black, [
      [-0.035, 0.143, 0.176],
      [0.023, 0.144, 0.172],
    ]);
    shell(head, steel, [
      [-0.164, 0.061, 0.082, 0.086],
      [-0.05, 0.136, 0.194],
      [-0.036, 0.142, 0.19],
    ]);
    shell(head, gold, [
      [0.023, 0.147, 0.173],
      [0.035, 0.148, 0.17],
    ]);
    river(
      [
        new V(0, 0.02, 0.171),
        new V(0, 0.18, 0.012),
        new V(0, 0.073, -0.143),
        new V(0, -0.113, -0.152),
      ],
      0.014,
      gold,
      head,
    );
    for (let i = 0; i < 4; i++)
      shell(hips, i === 1 ? leather : plate, [
        [-0.14 + 0.073 * i, 0.25 - 0.009 * i, 0.18],
        [-0.046 + 0.073 * i, 0.222 - 0.01 * i, 0.158],
      ]);
    mesh(hips, box, gold, 0, -0.024, 0.177, 0.104, 0.065, 0.018);
    shell(torso, red, [
      [0.475, 0.239, 0.19],
      [0.547, 0.22, 0.176],
      [0.62, 0.15, 0.14],
    ]);
    cape = mesh(torso, new T.PlaneGeometry(1, 1, 26, 28), red, 0, 0, 0);
  }
  for (let s of [-1, 1]) {
    const thigh = bone(hips, s * (big ? 0.22 : 0.124), 0, 0),
      shin = bone(thigh, 0, -0.444, 0),
      foot = bone(shin, 0, -0.414, 0);
    legs.push({ s, thigh, shin, foot });
    const arm = bone(torso, s * (big ? 0.526 : 0.281), 0.463, 0),
      elbow = bone(arm, 0, -0.355, 0),
      hand = bone(elbow, 0, -0.332, 0);
    arms.push({ arm, elbow, hand, s });
    if (big) {
      chunk(thigh, 0, -0.186, 0, 0.172, 0.298, 0.168);
      chunk(shin, 0, -0.155, 0, 0.16, 0.259, 0.157);
      chunk(foot, 0, 0.024, 0.071, 0.161, 0.105, 0.227);
      chunk(arm, 0, -0.058, 0, 0.217, 0.252, 0.205);
      chunk(elbow, 0, -0.139, 0, 0.174, 0.223, 0.165);
      chunk(hand, 0, 0, 0, 0.166, 0.152, 0.148);
      chunk(torso, s * 0.238, 0.414, 0.172, 0.235, 0.165, 0.131);
      for (let i = 0; i < 7; i++) {
        let spike = mesh(
          arm,
          spikeGeo,
          obsidian,
          s * (i * 0.071 - 0.13),
          0.237,
          -0.107 + R() * 0.18,
          1,
          0.35 + R() * 0.51,
          1,
        );
        spike.rotation.set(-0.52, 0, -s * i * 0.19);
        mesh(
          head,
          spikeGeo,
          white,
          s * (i * 0.014 + 0.017),
          -0.043 + R() * 0.027,
          0.286,
          0.091,
          0.044,
          0.09,
        ).rotation.x = PI;
      }
      for (let j = 0; j < 2; j++) {
        let horn = group(head, s * 0.13, 0.067, -0.034 * j);
        for (let i = 0; i < 8; i++) {
          horn.rotation.z = s * (i === 0 ? -1.21 : 0.283);
          horn.rotation.x = -0.09;
          mesh(
            horn,
            new T.CylinderGeometry(
              0.072 - 0.009 * i,
              0.091 - 0.009 * i,
              0.094,
              9,
            ),
            obsidian,
            0,
            0.043,
            0,
          );
          horn = group(horn, 0, 0.084 - j * 0.034, 0);
        }
      }
      mesh(
        head,
        coal,
        white,
        s * 0.084,
        0.044,
        0.265,
        0.053,
        0.012,
        0.021,
      ).rotation.z = s * 0.4;
    } else {
      for (let [p, l, r] of [
        [arm, 0.36, 0.082],
        [elbow, 0.329, 0.079],
        [thigh, 0.435, 0.112],
        [shin, 0.419, 0.095],
      ]) {
        shell(p, plate, [
          [-l, r * 0.74, r * 0.76],
          [-l * 0.64, r * 0.79, r * 0.91],
          [-l * 0.27, r, r * 1.08],
          [0, r * 0.86, r * 0.93],
        ]);
        mesh(p, ball, black, 0, 0, 0, r * 0.94, r, r);
        for (let j of [0.21, 0.83])
          shell(p, j < 0.5 ? gold : leather, [
            [-l * j - 0.024, r * 1.05, r * 1.12],
            [-l * j, r * 1.05, r * 1.12],
          ]);
      }
      for (let j = 0; j < 3; j++) {
        let pad = group(arm, s * 0.015, -j * 0.071, 0),
          r = 0.154 - 0.014 * j;
        shell(pad, plate, [
          [-0.039, r, r * 1.13],
          [0.036, r * 0.94, r],
          [0.103, r * 0.56, r * 0.62],
          [0.121, 0, 0],
        ]);
        shell(pad, gold, [
          [-0.044, r * 1.023, r * 1.15],
          [-0.028, r * 1.027, r * 1.166],
        ]);
      }
      mesh(shin, coal, steel, 0, 0, 0.091, 0.104, 0.123, 0.041);
      mesh(foot, ball, leather, 0, -0.039, 0.049, 0.093, 0.069, 0.167);
      for (let i = 0; i < 4; i++)
        mesh(
          foot,
          ball,
          plate,
          0,
          -0.025 - i * 0.008,
          0.04 + i * 0.041,
          0.094,
          0.063,
          0.061,
        );
      mesh(hand, ball, black, 0, 0, 0, 0.068, 0.083, 0.068);
      for (let i = 0; i < 4; i++)
        mesh(
          hand,
          ball,
          plate,
          s * 0.044,
          -0.05 + i * 0.032,
          0.031,
          0.038,
          0.019,
          0.054,
        );
    }
    if (s === -1) {
      blade = bone(hand, 0, 0, 0);
      let width = big ? 0.167 : 0.061;
      shell(blade, leather, [
        [-0.29, 0.032, 0.032],
        [0.166, 0.032, 0.032],
      ]);
      for (let i = 0; i < 9; i++)
        mesh(
          blade,
          new T.TorusGeometry(0.033, 0.005, 5, 12),
          gold,
          0,
          -0.229 + i * 0.042,
          0,
        ).rotation.x = PI / 2;
      shell(
        blade,
        big ? lava : plate,
        [
          [0.12, width, 0.038],
          [0.31, width * 1.34, 0.052],
          [1.48, width * 0.7, 0.034],
          [1.77, 0, 0],
        ],
        4,
      );
      for (let k of [-1, 1]) {
        river(
          [
            new V(0, 0.144, 0),
            new V(0.172 * k, 0.155, 0),
            new V(0.32 * k, 0.228, 0),
          ],
          0.028,
          big ? obsidian : gold,
          blade,
        );
        river(
          [
            new V(k * width, 0.16, 0),
            new V(k * width * 1.33, 0.32, 0),
            new V(k * width * 0.7, 1.46, 0),
            new V(0, 1.76, 0),
          ],
          big ? 0.037 : 0.012,
          big ? magma : ice,
          blade,
        );
        if (big)
          for (let i = 0; i < 10; i++)
            mesh(
              blade,
              coal,
              obsidian,
              k * 0.097,
              0.25 + i * 0.123,
              0,
              0.105,
              0.117,
              0.055,
            );
      }
      mesh(blade, coal, big ? hot : ice, 0, 0.151, 0, 0.07, 0.098, 0.076);
    }
  }
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return {
    root,
    p: root.position,
    hips,
    torso,
    head,
    arms,
    legs,
    cape,
    blade,
    big,
    phase: 0,
    walk: 0,
    turn: 0,
    hurt: 0,
    trail: [],
    base: new V(),
    tip: new V(),
  };
}
const hero = fighter(false),
  boss = fighter(true),
  H = hero.p,
  B = boss.p;
// Batch rigid plates per bone, preserving joint transforms and the flexible cloth.
function bindArmor(node) {
  for (let o of node.children.slice()) if (o.isBone || o.isGroup) bindArmor(o);
  const sets = new Map();
  for (let o of node.children)
    if (o.isMesh && o !== hero.cape) {
      if (!sets.has(o.material)) sets.set(o.material, []);
      sets.get(o.material).push(o);
    }
  for (let [m, set] of sets)
    if (set.length > 1) {
      let g = new T.BufferGeometry(),
        parts = set.map((o) => {
          o.updateMatrix();
          node.remove(o);
          return (
            o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
          ).applyMatrix4(o.matrix);
        });
      for (let key of ["position", "normal", "uv"]) {
        let n = parts[0].attributes[key].itemSize,
          buf = new Float32Array(
            parts.reduce((a, p) => a + p.attributes[key].array.length, 0),
          ),
          off = 0;
        for (let p of parts) {
          let a = p.attributes[key].array;
          buf.set(a, off);
          off += a.length;
        }
        g.setAttribute(key, new T.BufferAttribute(buf, n));
      }
      mesh(node, g, m, 0, 0, 0).castShadow = true;
    }
}
bindArmor(hero.root);
bindArmor(boss.root);
