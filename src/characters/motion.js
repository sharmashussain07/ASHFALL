const arc = (a, b) => Math.atan2(sin(b - a), cos(b - a));
function animate(f, dt, speed, strafe, yaw, action, u, lift, roll, fall) {
  const { big, root, hips, torso, head, arms, legs, cape, blade } = f,
    t = time.value;
  const slam = ["slam", "crash", "leap"].includes(action),
    back = action === "return" || action === "left",
    spin = action === "spin",
    special = action === "ice",
    rage = action === "rage" || action === "vent";
  const attack = !!action && !rage,
    sign = back ? -1 : 1;
  const contact = big ? 0.68 : 0.48,
    draw = attack ? smooth(u / (contact - 0.16)) : 0,
    cut = smooth((u - contact + 0.16) / 0.32),
    follow = draw * (1 - smooth((u - contact - 0.16) / (1 - contact - 0.16)));
  const lean = draw * (1 - cut),
    drive = follow * cut,
    hit = f.hurt;
  f.hurt = Math.max(0, hit - dt * 3);
  f.walk = mix(f.walk, clamp(speed / (big ? 2 : 4)), 1 - Math.exp(-dt * 13));
  f.phase += dt * speed * (big ? 1.29 : 2.39);
  let step = sin(f.phase) * f.walk * (big || vel.dot(forward) >= 0 ? 1 : -1),
    breath = sin(t * 2.85) * 0.017;
  f.turn = arc(root.rotation.y, yaw);
  root.rotation.y += f.turn * (1 - Math.exp(-dt * 16));
  const crouch =
    roll * 0.49 + fall * 0.59 + lean * 0.094 + drive * 0.125 + hit * 0.092;
  hips.position.set(
    0.062 * step + sign * (drive - lean) * 0.08,
    0.96 + lift - crouch + 0.036 * Math.abs(step),
    0.114 * drive,
  );
  hips.rotation.set(
    roll ? f.rollAngle : 0,
    step * 0.14 + sign * (drive - lean) * 0.45 + (spin ? tau * cut : 0),
    fall * (big ? -0.18 : 1.37),
  );
  torso.rotation.set(
    0.11 +
      f.walk * 0.168 +
      drive * 0.32 -
      lean * 0.22 -
      hit * 0.4 +
      fall * 0.86 +
      breath -
      (rage ? 0.45 * sin(u * PI) : 0),
    sign * (lean * 0.69 - drive * 0.84) - step * 0.22,
    strafe * -0.13 + sign * follow * 0.12,
  );
  head.rotation.set(-torso.rotation.x * 0.67, -torso.rotation.y * 0.65, 0);
  for (let { s, thigh, shin, foot } of legs) {
    let swing = Math.max(0, -s * cos(f.phase)) * f.walk;
    thigh.rotation.set(
      -0.19 +
        s * step * 0.59 * (1 - Math.abs(strafe)) -
        0.46 * swing -
        0.8 * crouch -
        0.35 * lift +
        s * 0.27 * (lean - drive),
      0,
      s * 0.108 + step * s * strafe * 0.41,
    );
    shin.rotation.x = 0.34 + swing * 0.84 + crouch * 1.65 + lift * 0.59;
    foot.rotation.x = -shin.rotation.x - thigh.rotation.x + swing * 0.28;
  }
  for (let { s, arm, elbow, hand } of arms) {
    let active = s < 0 ? 1 : 0.29;
    arm.rotation.set(
      -0.19 +
        s * 0.43 * step -
        active * (lean * (slam ? 2.18 : 0.8) + drive * 0.69) -
        0.4 * roll -
        (rage ? 1.2 * sin(PI * u) : 0),
      active * sign * (lean - drive) * 0.59,
      s * (0.27 + follow * 0.56 + (rage ? sin(u * PI) : 0)),
    );
    elbow.rotation.x = -0.57 - 0.33 * f.walk + drive * 0.47 - 0.35 * lean;
    hand.rotation.z = s * 0.13;
  }
  // Solve wrist relative to its animated forearm, in the facing frame.
  root.updateMatrixWorld(true);
  let a = mix(big ? -1.09 : -0.82, sign * mix(-1.68, 1.64, cut), follow);
  let pitch = mix(
    big ? -0.32 : 0.43,
    slam
      ? mix(1.78, big ? -0.63 : -0.49, cut)
      : (big ? -0.34 : 0.04) + sign * (cut - 0.5) * (back ? -0.94 : 0.59),
    follow,
  );
  if (slam) a *= 1 - follow;
  if (spin) a += tau * cut;
  let v = new V(
    sin(a) * cos(pitch),
    sin(pitch),
    cos(a) * cos(pitch),
  ).applyQuaternion(root.quaternion);
  if (!big && !bhp) v.lerp(Y, smooth(ending / 2));
  if (roll)
    v.set(0, 1, 0).applyQuaternion(hips.getWorldQuaternion(new T.Quaternion()));
  if (big && attack) {
    let origin = blade.getWorldPosition(new V()),
      target = H.clone()
        .setY(slam ? -0.8 : 1.1)
        .sub(origin)
        .normalize();
    if (slam) {
      let p = mix(1.55, -0.71, smooth((u - 0.45) / 0.24));
      target.y = 0;
      target.normalize().multiplyScalar(cos(p));
      target.y = sin(p);
    } else target.applyAxisAngle(Y, sign * (cut - 0.5) * 3.68);
    v.lerp(target, follow).normalize();
  }
  let local = v.applyQuaternion(
    blade.parent.getWorldQuaternion(new T.Quaternion()).invert(),
  );
  blade.quaternion.setFromUnitVectors(Y, local);
  f.prev = f.tip.clone();
  f.oldBase = f.base.clone();
  f.tip = blade.localToWorld(new V(0, 1.77, 0));
  f.base = blade.localToWorld(new V(0, 0.15, 0));
  f.active = attack && Math.abs(u - contact) < 0.16;
  f.updateTrail(dt, f.active);
  if (cape) {
    let attr = cape.geometry.attributes.position;
    f.flow = mix(
      f.flow || 0,
      0.18 +
        0.096 * speed +
        0.45 * lift +
        0.34 * follow +
        flash.intensity * 0.003,
      1 - Math.exp(-dt * 6),
    );
    for (let i = 0; i < attr.count; i++) {
      let x = (i % 27) / 13 - 1,
        y = Math.floor(i / 27) / 28,
        bend = f.flow * y + 0.1 * sin(y * 6 - t * 5);
      attr.setXYZ(
        i,
        x * (0.185 + 0.224 * y) +
          y *
            y *
            (0.118 * sin(t * 4 - y * 5) - 0.12 * f.turn + 0.26 * sign * drive),
        0.539 -
          y *
            (1.29 + 0.047 * sin(x * 14) + 0.031 * sin(47 * x)) *
            cos(bend * 0.72),
        -0.177 -
          y * (0.18 + sin(bend) * 0.76) +
          (0.026 + 0.029 * y) * sin(x * 17 + t * 3 - y * 7),
      );
    }
    attr.needsUpdate = true;
    cape.geometry.computeVertexNormals();
  }
}
function contactPoint(f, other) {
  let big = f.big,
    nearest = Infinity,
    result;
  for (let j = 0; j <= 6; j++) {
    let u = j / 6,
      a = f.oldBase.clone().lerp(f.base, u),
      b = f.prev.clone().lerp(f.tip, u),
      line = new T.Line3(a, b);
    for (let h of big ? [0.49, 1, 1.58] : [0.6, 1.4, 2.2, 3.1, 4.1, 5.1]) {
      let p = other.p.clone().setY(h + (big ? hero.lift : 0)),
        q = line.closestPointToPoint(p, true, new V()),
        d = q.distanceTo(p);
      if (d < nearest) {
        nearest = d;
        result = q;
      }
    }
  }
  return nearest < (big ? 0.9 : 1.53) ? result : null;
}
