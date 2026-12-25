const T = THREE,
  V = T.Vector3,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(54, 1, 0.06, 180),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
onresize = () => {
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize();
const { sin, cos, PI, random: R } = Math,
  tau = 2 * PI,
  clamp = (x) => Math.min(1, Math.max(0, x));
function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
const group = (p, ...a) => add(p, new T.Group(), ...a),
  basic = (color) => new T.MeshBasicMaterial({ color }),
  mat = (color) =>
    new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.48 });
const rock = new T.DodecahedronGeometry(1),
  ball = new T.IcosahedronGeometry(1, 1),
  box = new T.BoxGeometry(),
  cone = new T.ConeGeometry(1, 1, 7);
function mesh(p, g, m, x, y, z, a = 1, b = a, c = a) {
  let o = add(p, new T.Mesh(g, m), x, y, z);
  o.scale.set(a, b, c);
  return o;
}
const time = { value: 0 },
  heat = { value: 1 };
function shader(code) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { t: time, h: heat },
    vertexShader: `
varying vec3 w;
void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 w;uniform float t,h;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.1)))*43758.54);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){return noise(p)*.52+noise(p*2.1)*.26+noise(p*4.3)*.14+noise(p*9.)*.08;}
float cracks(vec2 p){vec2 f=fract(p),i=floor(p);float a=5.,b=5.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 k=vec2(float(x),float(y));vec2 d=k+.78*vec2(hash(i+k),hash(i+k+33.))-f;float q=dot(d,d);b=min(b,max(q,a));a=min(a,q);}return b-a;}
void main(){vec3 d=normalize(w-cameraPosition);float dist=distance(w,cameraPosition);vec3 fire=vec3(1.,.31,.035);
${code}
gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);}`,
  });
}
const sky = mesh(
  scene,
  new T.SphereGeometry(128, 48, 32),
  shader(`
vec2 p=d.xz/(max(0.,d.y)+.12);float n=cloud(p*vec2(1.4,3.)+t*.008);
vec3 col=mix(vec3(1.05,.39,.24),vec3(.038,.063,.175),smoothstep(-.09,.38,d.y+n*.17-.08));
col+=vec3(.57,.34,.44)*(n-.42);
col+=step(.997,hash(floor(p*135.)))*smoothstep(.15,.6,d.y)*.6;`),
);
const lava = shader(`
vec2 p=vec2(w.x+w.z*.73,w.y+w.z*.39)*1.7;float n=cloud(p*2.+vec2(0.,-t*.28));
float a=cracks(p+n*.53);
vec3 normal=normalize(cross(dFdx(w),dFdy(w)));
float rim=pow(1.-abs(dot(normal,d)),3.);
vec3 col=vec3(.095,.041,.061)+vec3(.19,.16,.2)*max(0.,normal.y)*n+rim*vec3(.33,.16,.09);
col+=fire*h*(exp(-a*21.)*2.5+1.3*smoothstep(.58,.82,n))*smoothstep(.29,.65,n);`);
const stone = mat(0x211d2b),
  black = mat(0x11111b),
  gold = mat(0xd98a39),
  steel = mat(0x5b6778),
  red = mat(0x9b1021),
  hot = basic(0xff7520),
  white = basic(0xffefac),
  ice = basic(0xa6efff);
let audio;
function sound(freq, duration) {
  if (!audio || (typeof saveData !== "undefined" && saveData.settings && !saveData.settings.sound)) return;
  let n = audio.createBuffer(
      1,
      Math.ceil(audio.sampleRate * duration),
      audio.sampleRate,
    ),
    a = n.getChannelData(0),
    v = 0;
  for (let i = 0; i < a.length; i++) {
    let u = i / a.length;
    v = v * 0.87 + (R() - 0.5) * 0.32;
    a[i] =
      (v +
        sin(((freq * 6.28 * i) / audio.sampleRate) * (1 - 0.42 * u)) * 0.15) *
      (1 - u) ** 3;
  }
  let src = audio.createBufferSource();
  src.buffer = n;
  src.connect(audio.destination);
  src.start();
}
const mix = T.MathUtils.lerp,
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  Y = new V(0, 1, 0);
let quality = 1;
const hdr = new RGBELoader().parse(
  Uint8Array.from(atob(media.sunset), (s) => s.charCodeAt(0)).buffer,
);
const env = new T.DataTexture(
  hdr.data,
  hdr.width,
  hdr.height,
  T.RGBAFormat,
  hdr.type,
);
env.mapping = T.EquirectangularReflectionMapping;
env.needsUpdate = true;
scene.environment = env;
function pbr(name, size, color, metalness = 0) {
  function map(k) {
    let m = new T.TextureLoader().load(
      "data:image/jpeg;base64," + media[name + "_" + k],
    );
    m.wrapS = m.wrapT = T.RepeatWrapping;
    m.repeat.setScalar(size);
    m.anisotropy = 4;
    return m;
  }
  let albedo = map("diff"),
    arm = map("arm");
  albedo.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    map: albedo,
    roughnessMap: arm,
    aoMap: arm,
    normalMap: map("nor_gl"),
    metalness,
    color,
    envMapIntensity: 0.49,
  });
}
const ground = pbr("rock_ground_02", 13, 0x646074),
  cliff = pbr("rock_face_03", 2, 0x635766),
  plate = pbr("metal_plate", 1, 0x868fa3, 0.72);
gold.metalness = 0.74;
gold.flatShading = false;
red.flatShading = false;
red.side = T.DoubleSide;
scene.fog = new T.FogExp2(0x46364f, 0.016);
const sun = add(scene, new T.DirectionalLight(0xffac72, 3.6), 9, 15, -11);
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, {
  left: -20,
  right: 20,
  bottom: -20,
  top: 20,
  near: 0.1,
  far: 62,
});
sun.shadow.normalBias = 0.035;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
add(scene, new T.HemisphereLight(0x96afff, 0xc34b21, 1.24));
add(scene, new T.DirectionalLight(0x97c4ff, 2.4), -7, 5, 6);
const target = new T.WebGLRenderTarget(1, 1, {
  type: renderer.extensions.has("EXT_color_buffer_float")
    ? T.HalfFloatType
    : T.UnsignedByteType,
});
const post = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const grade = new T.ShaderMaterial({
  uniforms: { tex: { value: target.texture }, t: time, q: { value: 1 } },
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `
varying vec2 v;uniform sampler2D tex;uniform float t,q;
void main(){vec3 c=texture2D(tex,v).rgb,b=vec3(0.);
if(q>.5){
for(int i=0;i<20;i++){float a=float(i)*2.4;vec2 o=vec2(cos(a)*.6,sin(a))*(.002+.0016*float(i));
vec3 f=texture2D(tex,v+o).rgb;b+=max(min(f,vec3(6.))-.58,0.)*.034;}
c=texture2D(tex,v+.002*vec2(sin(v.y*245.+t*6.),cos(v.x*155.+t*5.))*min(1.,b.r)).rgb+b;}
c*=vec3(1.06,.97,1.04)*(1.07-.77*dot(v-.5,v-.5));
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.47)),1.);}`,
});
mesh(post, new T.PlaneGeometry(2, 2), grade, 0, 0, 0);
onresize = () => {
  renderer.setPixelRatio(Math.min(devicePixelRatio, [0.65, 1, 1.45][quality]));
  renderer.setSize(innerWidth, innerHeight);
  target.samples = quality === 2 ? 4 : 0;
  target.setSize(renderer.domElement.width, renderer.domElement.height);
  grade.uniforms.q.value = quality;
  sun.castShadow = quality > 0;
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize();
function render() {
  renderer.setRenderTarget(target);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  renderer.render(post, ortho);
}
