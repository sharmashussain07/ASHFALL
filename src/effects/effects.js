const pool = Array.from({ length: 1800 }, () => ({
    life: 0,
    p: new V(),
    v: new V(),
  })),
  cloudGeo = new T.BufferGeometry();
let cursor = 0;
for (let [key, n] of [
  ["position", 3],
  ["tint", 3],
  ["params", 3],
])
  cloudGeo.setAttribute(
    key,
    new T.BufferAttribute(new Float32Array(pool.length * n), n),
  );
const cloudMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { res: { value: 720 }, t: time },
  vertexShader: `
attribute vec3 params,tint;varying vec3 a,c;uniform float res;
void main(){a=params;c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(res*a.x/max(.1,-p.z),1.,240.);}`,
  fragmentShader: `
varying vec3 a,c;uniform float t;
float rand(vec2 p){return fract(sin(dot(p,vec2(51.63,31.7)))*4672.86);}
float n(vec2 p){vec2 i=floor(p),f=smoothstep(0.,1.,fract(p));return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
void main(){vec2 p=gl_PointCoord-.5;float f=max(0.,1.-length(p)*2.);
if(a.z>0.){float v=n(p*6.+vec2(0.,t))+n(p*14.-t)*.5;f*=v;
if(a.z>1.5){f*=max(0.,1.-abs(p.x)*3.+p.y*.7);gl_FragColor=vec4(c*(.4+3.*f),smoothstep(.06,.46,f)*a.y);return;}}
gl_FragColor=vec4(c,f*a.y);}`,
});
const cloudPoints = add(scene, new T.Points(cloudGeo, cloudMat));
cloudPoints.frustumCulled = false;
const flame = [3, 0.44, 0.024],
  blue = [0.29, 1.8, 4],
  spark = [5, 2, 0.3],
  smoke = [0.097, 0.072, 0.09];
function emit(p, v, color, size, life, g, type = 0) {
  let o = pool[cursor++ % pool.length];
  o.p.copy(p);
  o.v.copy(v);
  Object.assign(o, { color, size, max: life, life, g, type });
}
function plume(p, s) {
  emit(
    p,
    new V(R() * 0.7, 1.5 + R(), 0.1).multiplyScalar(s),
    smoke,
    1.6 * s,
    1.5 + R(),
    -0.4,
    1,
  );
  emit(
    p,
    new V(R() - 0.5, 2 + R() * 2, 0.1).multiplyScalar(s),
    flame,
    s * 0.94,
    0.32 + R() * 0.27,
    0,
    2,
  );
  emit(
    p,
    new V(R() - 0.5, 2 + R() * 4, R() - 0.5).multiplyScalar(s),
    spark,
    0.068 * s,
    1,
    4,
  );
}
const flash = add(scene, new T.PointLight(0xffac45, 0, 12)),
  cold = add(scene, new T.PointLight(0x62bdff, 3, 5)),
  burn = add(scene, new T.PointLight(0xff530b, 44, 13));
const wave = mesh(
  scene,
  new T.RingGeometry(0.974, 1, 96),
  new T.MeshBasicMaterial({
    transparent: true,
    color: 0xff8822,
    side: T.DoubleSide,
  }),
  0,
  0.1,
  0,
);
wave.rotation.x = -PI / 2;
let waveLife = 0;
const fragments = Array.from({ length: 48 }, () => {
  let o = mesh(scene, coal, cliff, 0, 0, 0);
  o.visible = false;
  return o;
});
function explode(p, large = false) {
  let s = large ? 2 : 1;
  flash.position.copy(p);
  flash.position.y += 0.6;
  flash.intensity = 150 * s;
  if (large) {
    wave.position.copy(p).setY(0.09);
    waveLife = 0.8;
  }
  for (let j = 0; j < 115 * s; j++) {
    let v = new V(R() - 0.5, R() - 0.19, R() - 0.5).multiplyScalar(
      (6 + R() * 13) * s,
    );
    emit(
      p,
      v,
      j % 4 ? spark : large ? flame : blue,
      0.038 + R() * 0.1,
      0.18 + R() * 0.67,
      14,
    );
    if (j % 7 === 0)
      emit(
        p,
        v.clone().multiplyScalar(0.22),
        j % 2 ? flame : smoke,
        s * (0.8 + R()),
        0.51 + R() * 0.52,
        1,
        j % 2 ? 2 : 1,
      );
  }
  for (let o of fragments.slice(0, large ? 48 : 13)) {
    o.visible = true;
    o.position.copy(p);
    o.scale.setScalar((0.02 + R() * 0.092) * s);
    o.v = new V(R() - 0.5, R(), R() - 0.5).multiplyScalar(6 * s);
  }
}
function particles(dt) {
  flash.intensity *= Math.exp(-14 * dt);
  waveLife -= dt;
  wave.visible = waveLife > 0;
  wave.scale.setScalar(1 + (0.8 - waveLife) * 13);
  wave.material.opacity = waveLife;
  for (let o of fragments)
    if (o.visible) {
      o.position.addScaledVector(o.v, dt);
      o.v.y -= dt * 19;
      o.rotation.x += dt * 6;
      if (o.position.y < 0) o.visible = false;
    }
  let { position, tint, params } = cloudGeo.attributes,
    n = 0;
  for (let o of pool)
    if ((o.life -= dt) > 0) {
      let a = o.life / o.max;
      o.v.multiplyScalar(Math.exp(-dt * 0.71));
      o.v.y -= dt * o.g;
      o.p.addScaledVector(o.v, dt);
      position.setXYZ(n, o.p.x, o.p.y, o.p.z);
      tint.setXYZ(n, ...o.color);
      params.setXYZ(
        n++,
        o.size * (o.type === 1 ? 2.8 - a * 2 : 1),
        o.type === 1 ? a * 0.59 : Math.min(1, a * 2),
        o.type,
      );
    }
  cloudGeo.setDrawRange(0, n);
  position.needsUpdate = tint.needsUpdate = params.needsUpdate = true;
  cloudMat.uniforms.res.value = target.height;
}
function ribbon(f) {
  let geo = new T.BufferGeometry(),
    idx = [];
  geo.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(32 * 6), 3),
  );
  geo.setAttribute("uv", new T.BufferAttribute(new Float32Array(32 * 4), 2));
  for (let i = 0; i < 62; i += 2)
    idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  geo.setIndex(idx);
  let mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { tone: { value: new V(...(f.big ? flame : blue)) } },
    vertexShader: `
 varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 u;uniform vec3 tone;void main(){float rim=exp(-abs(u.x-.86)*41.);gl_FragColor=vec4(tone*(.3+.55*u.x)+rim*2.,u.y*smoothstep(.0,.6,u.x)*(1.-smoothstep(.88,1.,u.x)));}`,
  });
  f.trailMat = mat;
  mesh(scene, geo, mat, 0, 0, 0).frustumCulled = false;
  f.updateTrail = (dt, on) => {
    let list = f.trail;
    for (let p of list) p.age += dt;
    while (list.length && list[0].age > 0.205) list.shift();
    if (on) {
      list.push({ a: f.base.clone(), b: f.tip.clone(), age: 0 });
      if (list.length > 32) list.shift();
      emit(
        f.tip,
        new V(R() - 0.5, 1, R() - 0.5),
        f.big ? flame : blue,
        0.104,
        0.3,
        4,
      );
    }
    let { position, uv } = geo.attributes;
    list.forEach(({ a, b, age }, i) => {
      let end = b.clone().lerp(a, -0.1);
      position.setXYZ(i * 2, a.x, a.y, a.z);
      position.setXYZ(i * 2 + 1, end.x, end.y, end.z);
      uv.setXY(i * 2, 0, 1 - age / 0.205);
      uv.setXY(i * 2 + 1, 1, 1 - age / 0.205);
    });
    geo.setDrawRange(0, Math.max(0, list.length - 1) * 6);
    position.needsUpdate = uv.needsUpdate = true;
  };
}
ribbon(hero);
ribbon(boss);
const scars = [];
for (let i = 0; i < 15; i++) {
  let pts = [];
  for (let j = 0; j < 12; j++) pts.push(new V(0.38 * j, 0.034, R() * 0.41));
  let o = river(pts, 0.042);
  o.rotation.y = i * 2.4;
  scars.push(o);
}
const rays = group(scene);
for (let i = 0; i < 35; i++) {
  let o = mesh(
    rays,
    new T.CylinderGeometry(0.105, 0.012, 10, 6),
    new T.MeshBasicMaterial({
      color: 0xffb331,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    0,
    0,
    0,
  );
  o.geometry.translate(0, 5, 0);
  o.material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { opacity: { value: 0.6 } },
    vertexShader:
      "varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying float y;uniform float opacity;void main(){gl_FragColor=vec4(2.,1.,.32,opacity*pow(max(0.,1.-y*.1),2.));}",
  });
  o.rotation.z = R() * tau;
  o.rotation.x = R() * 2;
}
