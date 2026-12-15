// Cartoon rendering helpers: toon gradient + screen-space outline pass.
import * as THREE from 'three';

let _grad;
export function toonGrad() {
  if (_grad) return _grad;
  const data = new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.generateMipmaps = false; _grad.needsUpdate = true;
  return _grad;
}

export const PALETTE = [
  { id: 'white', n: 'Weiß', c: '#f7f4ee' },
  { id: 'cream', n: 'Creme', c: '#f3e2c0' },
  { id: 'yellow', n: 'Gelb', c: '#ffd23f' },
  { id: 'orange', n: 'Orange', c: '#ff9f43' },
  { id: 'red', n: 'Rot', c: '#ef5350' },
  { id: 'pink', n: 'Rosa', c: '#f7a1c4' },
  { id: 'purple', n: 'Lila', c: '#a37be0' },
  { id: 'blue', n: 'Blau', c: '#4d8fe8' },
  { id: 'lightblue', n: 'Hellblau', c: '#8fd3ff' },
  { id: 'mint', n: 'Mint', c: '#7ee0c3' },
  { id: 'green', n: 'Grün', c: '#5cbf6b' },
  { id: 'wood', n: 'Holz', c: '#d9a86c' },
  { id: 'brown', n: 'Braun', c: '#8a5a3c' },
  { id: 'grey', n: 'Grau', c: '#9aa3ad' },
  { id: 'black', n: 'Schwarz', c: '#3b3f46' },
];
export const PAL = Object.fromEntries(PALETTE.map(p => [p.id, p]));
export function nearestPalette(hex) {
  const a = new THREE.Color(hex); let best = PALETTE[0], bd = Infinity;
  for (const p of PALETTE) { const b = new THREE.Color(p.c); const d = (a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2; if (d < bd) { bd = d; best = p; } }
  return best.id;
}

const normalVS = `varying vec3 vN; varying float vD;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv;
#include <logdepthbuf_vertex>
}`;
const normalFS = `varying vec3 vN; varying float vD; uniform float uFar;
void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*0.5+0.5, clamp(vD/uFar,0.0,1.0)); }`;
const quadVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const quadFS = `varying vec2 vUv; uniform sampler2D tN; uniform vec2 uTexel; uniform vec3 uColor; uniform float uStrength;
vec4 S(vec2 o){ return texture2D(tN, vUv + o*uTexel); }
void main(){
  vec4 c = S(vec2(0.0));
  vec4 a = S(vec2(1.0,0.0)), b = S(vec2(-1.0,0.0)), d = S(vec2(0.0,1.0)), e = S(vec2(0.0,-1.0));
  float dc = c.a;
  float dd = max(max(abs(a.a-dc), abs(b.a-dc)), max(abs(d.a-dc), abs(e.a-dc)));
  float depthEdge = smoothstep(0.035, 0.07, dd / max(dc, 0.002));
  vec3 nc = c.rgb*2.0-1.0;
  float nd = 0.0;
  nd = max(nd, 1.0 - dot(nc, a.rgb*2.0-1.0)); nd = max(nd, 1.0 - dot(nc, b.rgb*2.0-1.0));
  nd = max(nd, 1.0 - dot(nc, d.rgb*2.0-1.0)); nd = max(nd, 1.0 - dot(nc, e.rgb*2.0-1.0));
  float normalEdge = smoothstep(0.35, 0.6, nd);
  float edge = max(depthEdge, normalEdge) * uStrength;
  if (edge < 0.02) discard;
  gl_FragColor = vec4(uColor, edge);
}`;

export class Outliner {
  constructor(renderer, { far = 6000, color = '#2b2d42', strength = 0.9, scale = 1 } = {}) {
    this.r = renderer; this.scale = scale;
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: true });
    this.mat = new THREE.ShaderMaterial({ vertexShader: normalVS, fragmentShader: normalFS, uniforms: { uFar: { value: far } }, side: THREE.DoubleSide });
    this.quadMat = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: quadFS, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { tN: { value: this.rt.texture }, uTexel: { value: new THREE.Vector2() }, uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.quadMat); this.quad.frustumCulled = false;
    this.qScene = new THREE.Scene(); this.qScene.add(this.quad);
    this.qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._c = new THREE.Color();
  }
  render(scene, camera) {
    const r = this.r; const size = r.getDrawingBufferSize(new THREE.Vector2());
    const w = Math.max(1, Math.round(size.x * this.scale)), h = Math.max(1, Math.round(size.y * this.scale));
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    this.quadMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    const bg = scene.background, ov = scene.overrideMaterial, mask = camera.layers.mask;
    const cc = r.getClearColor(this._c).clone(), ca = r.getClearAlpha();
    const sm = r.shadowMap.enabled;
    // normal + depth pass (layer 0 only)
    scene.background = null; scene.overrideMaterial = this.mat; camera.layers.set(0); r.shadowMap.enabled = false;
    r.setRenderTarget(this.rt); r.setClearColor(0x808080, 1); r.clear(); r.render(scene, camera);
    // colour pass
    scene.overrideMaterial = ov; scene.background = bg; camera.layers.mask = mask; r.shadowMap.enabled = sm;
    r.setRenderTarget(null); r.setClearColor(cc, ca); r.clear(); r.render(scene, camera);
    // outlines on top
    const ac = r.autoClear; r.autoClear = false; r.render(this.qScene, this.qCam); r.autoClear = ac;
  }
}
