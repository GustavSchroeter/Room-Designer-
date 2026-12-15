// Cartoon characters: SVG avatars for the UI and a small 3D figure for the room.
import * as THREE from 'three';
import { toonGrad } from './toon.js';

const INK = '#2b2d42';
function hairSVG(ch) {
  const c = ch.hair;
  switch (ch.style) {
    case 'pony': return `<path d="M22 46c0-20 12-30 28-30s28 10 28 30c-6-8-16-12-28-12S28 38 22 46z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M76 34c10 4 12 18 6 28-2-8-4-14-10-18z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    case 'bun': return `<circle cx="50" cy="14" r="9" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M22 46c0-20 12-30 28-30s28 10 28 30c-5-10-16-15-28-15S27 36 22 46z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    case 'bob': return `<path d="M20 58c-4-26 10-42 30-42s34 16 30 42c-4-4-6-12-6-20-8-4-18-6-24-6s-16 2-24 6c0 8-2 16-6 20z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    case 'curly': return `<g fill="${c}" stroke="${INK}" stroke-width="3">${[[28, 28], [38, 20], [50, 17], [62, 20], [72, 28], [24, 38], [76, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`;
    case 'long': return `<path d="M18 74c-2-34 8-58 32-58s34 24 32 58c-4 0-6-4-8-10 0-14-2-22-4-28-6 4-14 6-20 6s-14-2-20-6c-2 6-4 14-4 28-2 6-4 10-8 10z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    case 'spiky': return `<path d="M22 44l2-16 8 6 4-14 8 9 6-13 6 13 8-9 4 14 8-6 2 16c-8-6-18-9-28-9s-20 3-28 9z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    case 'afro': return `<circle cx="50" cy="36" r="30" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    default: return `<path d="M22 44c0-18 12-28 28-28s28 10 28 28c-6-6-16-9-28-9s-22 3-28 9z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
  }
}
export function avatar(ch, mood = 'neutral') {
  const mouth = mood === 'happy' ? `<path d="M40 56q10 12 20 0" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : mood === 'sad' ? `<path d="M41 61q9-7 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M42 58q8 4 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const eyes = mood === 'happy' ? `<path d="M36 44q4-5 8 0M56 44q4-5 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : `<ellipse cx="40" cy="44" rx="3.2" ry="4.2" fill="${INK}"/><ellipse cx="60" cy="44" rx="3.2" ry="4.2" fill="${INK}"/>`;
  const back = ch.style === 'afro' || ch.style === 'long' ? hairSVG(ch) : '';
  const front = ch.style === 'afro' ? '' : ch.style === 'long' ? `<path d="M26 42c4-12 14-18 24-18s20 6 24 18c-8-4-16-6-24-6s-16 2-24 6z" fill="${ch.hair}" stroke="${INK}" stroke-width="3"/>` : hairSVG(ch);
  return `<svg viewBox="0 0 100 100" class="avatar" aria-hidden="true">
    <path d="M14 100c2-18 16-26 36-26s34 8 36 26z" fill="${ch.shirt}" stroke="${INK}" stroke-width="3"/>
    ${back}
    <circle cx="50" cy="46" r="26" fill="${ch.skin}" stroke="${INK}" stroke-width="3"/>
    ${front}
    <circle cx="33" cy="54" r="4" fill="#ff8fa3" opacity=".55"/><circle cx="67" cy="54" r="4" fill="#ff8fa3" opacity=".55"/>
    ${eyes}${mouth}
    ${ch.glasses ? `<g fill="none" stroke="${INK}" stroke-width="2.5"><circle cx="40" cy="44" r="7"/><circle cx="60" cy="44" r="7"/><path d="M47 44h6"/></g>` : ''}
    ${ch.beard ? `<path d="M30 54q20 26 40 0q-4 14-20 14t-20-14z" fill="${ch.hair}" stroke="${INK}" stroke-width="2.5"/>` : ''}
  </svg>`;
}

const T = c => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad() });
export function figure(ch) {
  const g = new THREE.Group(); const s = ch.kid ? 0.78 : 1;
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const shirt = T(ch.shirt), skin = T(ch.skin), hair = T(ch.hair), ink = T('#2b2d42'), pants = T('#3d4a6b');
  add(new THREE.CylinderGeometry(6, 6, 34, 12), pants, -8, 17, 0); add(new THREE.CylinderGeometry(6, 6, 34, 12), pants, 8, 17, 0);
  add(new THREE.CapsuleGeometry(20, 26, 6, 16), shirt, 0, 58, 0);
  const armL = add(new THREE.CapsuleGeometry(5, 26, 4, 10), shirt, -25, 60, 0); armL.rotation.z = -0.35;
  const armR = add(new THREE.CapsuleGeometry(5, 26, 4, 10), shirt, 25, 60, 0); armR.rotation.z = 0.35;
  add(new THREE.SphereGeometry(23, 24, 16), skin, 0, 104, 0);
  const cap = add(new THREE.SphereGeometry(24.5, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), hair, 0, 106, -1.5);
  if (ch.style === 'afro') cap.scale.setScalar(1.3);
  if (ch.style === 'long' || ch.style === 'bob') { const back = add(new THREE.CapsuleGeometry(20, 20, 4, 12), hair, 0, 96, -9); back.scale.z = 0.6; }
  if (ch.style === 'bun' || ch.style === 'pony') add(new THREE.SphereGeometry(9, 12, 10), hair, 0, 128, -12);
  add(new THREE.SphereGeometry(3.2, 10, 8), ink, -8, 107, 20.5); add(new THREE.SphereGeometry(3.2, 10, 8), ink, 8, 107, 20.5);
  const smile = add(new THREE.TorusGeometry(7, 1.6, 6, 16, Math.PI), ink, 0, 98, 21); smile.rotation.z = Math.PI;
  const cheek = T('#ff9fb0'); add(new THREE.SphereGeometry(3.5, 10, 8), cheek, -15, 99, 17).scale.z = 0.4; add(new THREE.SphereGeometry(3.5, 10, 8), cheek, 15, 99, 17).scale.z = 0.4;
  g.scale.setScalar(s);
  g.userData.arms = [armL, armR];
  return g;
}
