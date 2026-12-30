// Haut-Doubs : relief du plateau et du Mont d'Or, forêts d'épicéas, érables isolés dans les pâtures,
// fermes comtoises à grand toit et tuyé, village au clocher comtois, clôtures, vaches montbéliardes, panneaux.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// ---------- bruit ----------
const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const lisse = t => t * t * (3 - 2 * t);
function bruit(x, z) { const xi = Math.floor(x), zi = Math.floor(z), fx = lisse(x - xi), fz = lisse(z - zi); const a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1); return (a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz) * 2 - 1; }
export function fbm(x, z, o = 5) { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * bruit(x * f, z * f); f *= 2.03; a *= .5; } return s; }
const crete = (x, z) => 1 - Math.abs(fbm(x, z, 4));
// relief hors piste : ondulations du plateau, puis les montagnes du Jura qui ferment l'horizon (le Mont d'Or au sud-ouest)
export function reliefDoubs(cx, cz) {
  return (x, z, d, by) => {
    const near = Math.min(1, Math.max(0, d - 18) / 70), plateau = fbm(x * .0042, z * .0042) * 22 * near + fbm(x * .017, z * .017, 3) * 2.5 * near;
    const r = Math.hypot(x - cx, z - cz), a = Math.atan2(z - cz, x - cx), m = Math.min(1, Math.max(0, (r - 620) / 520)), mont = m * m * (90 + 170 * crete(x * .0016, z * .0016) + 140 * Math.max(0, Math.cos(a - 3.6)) * m);
    return by - .15 + Math.max(0, d - 16) * .025 + plateau + mont;
  };
}
// densité de forêt : bois sur les reliefs et en lisières, pâtures ouvertes sur le plateau
export const foret = (x, z) => fbm(x * .0055 + 7.3, z * .0055 - 2.1, 4) + .1;
export function couleurSol(c, x, z, y, ny, dTrack) {
  const f = foret(x, z), v = fbm(x * .03, z * .03, 3), roche = Math.max(0, (.86 - ny) * 4);
  if (f > 0 && dTrack > 40) c.setHSL(.26 + v * .02, .35, .5 + v * .06); // sous-bois, plus sombre
  else c.setHSL(.19 + v * .035, .75 + v * .1, .9 + v * .1); // prairie d'altitude, sur la texture d'herbe
  if (roche > 0) c.lerp(new THREE.Color(.52, .5, .46), Math.min(.85, roche));
  return c;
}
// ---------- textures peintes ----------
const toile = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const R = Math.random;
let TX = null; function tex() {
  if (TX) return TX;
  const crepi = toile(512, 512, (g, w, h) => { g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 200 + R() * 40 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 18},.25)`; g.fillRect(R() * w, R() * h, 2, 2); } const gr = g.createLinearGradient(0, h * .8, 0, h); gr.addColorStop(0, '#0000'); gr.addColorStop(1, '#6b5e4a55'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const bois = toile(512, 512, (g, w, h) => { for (let x = 0; x < w; x += 22) { const v = 92 + R() * 40 | 0; g.fillStyle = `rgb(${v},${v * .72 | 0},${v * .5 | 0})`; g.fillRect(x, 0, 21, h); g.fillStyle = '#0003'; g.fillRect(x + 20, 0, 2, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,25,15,${R() * .25})`; g.fillRect(x + R() * 20, R() * h, 1, 20 + R() * 60); } } });
  const tavaillons = toile(512, 512, (g, w, h) => { g.fillStyle = '#7d756a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 9; x < w; x += 18) { const v = 95 + R() * 55 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 16})`; g.fillRect(x, y, 16, 15); g.fillStyle = '#0004'; g.fillRect(x, y + 13, 16, 2); } });
  const tuiles = toile(512, 512, (g, w, h) => { g.fillStyle = '#5b4a40'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 14) for (let x = (y / 14 % 2) * 12; x < w; x += 24) { const v = R(); g.fillStyle = `rgb(${110 + v * 50 | 0},${72 + v * 28 | 0},${55 + v * 20 | 0})`; g.beginPath(); g.ellipse(x + 12, y + 7, 11, 8, 0, 0, Math.PI); g.fill(); g.fillStyle = '#0003'; g.fillRect(x, y + 12, 24, 2); } for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(70,90,40,${R() * .25})`; g.fillRect(R() * w, R() * h, 3, 2); } });
  const tole = toile(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? '#6e6f70' : '#5d5f61'; g.fillRect(x, 0, 8, h); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,70,40,${R() * .2})`; g.fillRect(R() * w, R() * h, 2, 6); } });
  const fen = toile(256, 256, (g, w, h) => { g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe9dc'; g.fillRect(70, 40, 116, 176); g.fillStyle = '#2b3138'; g.fillRect(84, 52, 88, 152); g.fillStyle = '#e8e4dc'; g.fillRect(126, 52, 4, 152); g.fillRect(84, 124, 88, 4); g.fillStyle = '#3f6b45'; g.fillRect(28, 46, 40, 164); g.fillRect(188, 46, 40, 164); g.fillStyle = '#2c5233'; for (let y = 52; y < 205; y += 12) { g.fillRect(30, y, 36, 3); g.fillRect(190, y, 36, 3); } });
  const porte = toile(256, 256, (g, w, h) => { g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#b6ab97'; g.beginPath(); g.moveTo(16, h); g.lineTo(16, 60); g.quadraticCurveTo(128, -10, 240, 60); g.lineTo(240, h); g.fill(); g.fillStyle = '#6a4a2e'; g.beginPath(); g.moveTo(30, h); g.lineTo(30, 70); g.quadraticCurveTo(128, 8, 226, 70); g.lineTo(226, h); g.fill(); for (let x = 30; x < 226; x += 14) { g.fillStyle = '#0002'; g.fillRect(x, 60, 2, h); } g.fillStyle = '#4a321e'; g.fillRect(126, 60, 4, h); });
  const vache = toile(256, 128, (g, w, h) => { g.fillStyle = '#f2ede4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a3b1c'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(R() * w, 20 + R() * 70, 18 + R() * 30, 12 + R() * 22, R() * 3, 0, 7); g.fill(); } g.fillRect(0, 0, w, 18); });
  const bulbe = toile(256, 256, (g, w, h) => { const C = ['#7d2f22', '#c8a23a', '#2f5a3a', '#e3dccb']; for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 8; x < w; x += 16) { g.fillStyle = C[((x / 16 | 0) + (y / 16 | 0) * 2) % 4]; g.beginPath(); g.ellipse(x + 8, y + 8, 7, 7, 0, 0, Math.PI); g.fill(); } });
  const pierre = toile(512, 256, (g, w, h) => { g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 22) for (let x = (y / 22 % 2) * 20; x < w; x += 40 + R() * 20) { const v = 120 + R() * 60 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(x, y, 36 + R() * 14, 19); } });
  const M = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: .9, envMapIntensity: .4, ...o });
  TX = { crepi: M(crepi), bois: M(bois), tav: M(tavaillons), tuiles: M(tuiles, { roughness: .8 }), tole: M(tole, { roughness: .55, metalness: .4 }), fen: M(fen), porte: M(porte), vache: M(vache), bulbe: M(bulbe, { roughness: .35, metalness: .2 }), pierre: M(pierre), sombre: M(null, { color: 0x3a3228 }), blanc: M(null, { color: 0xf0ece4 }) };
  return TX;
}
// boîte dont les UV suivent les mètres (pour répéter les textures)
function boiteM(w, h, d, x, y, z, rep = 4) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)) > .5 ? 'zy' : Math.abs(n.getY(i)) > .5 ? 'xz' : 'xy', a = p['get' + ax[0].toUpperCase()](i), b = p['get' + ax[1].toUpperCase()](i); uv.setXY(i, a / rep, b / rep); } return g.translate(x, y, z); }
// plan vertical portant une image (fenêtre, porte) collé à une façade
const decal = (w, h, x, y, z, ry) => new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z);
// toit à deux pans avec demi-croupes, comme sur les fermes du Haut-Doubs
function toit(L, D, hb, hf, deb = 1.2, croupe = .22) {
  const x0 = -L / 2 - deb, x1 = L / 2 + deb, z0 = -D / 2 - deb, z1 = D / 2 + deb, xc0 = x0 + (x1 - x0) * croupe * .5, xc1 = x1 - (x1 - x0) * croupe * .5, yh = hb + (hf - hb) * .62;
  const P = [], U = [], q = (a, b, c, d) => { for (const v of [a, b, c, a, c, d]) { P.push(...v); U.push(v[0] / 3, (v[2] + v[1]) / 3); } }, t = (a, b, c) => { for (const v of [a, b, c]) { P.push(...v); U.push(v[0] / 3, (v[2] + v[1]) / 3); } };
  const A = [x0, hb, z0], B = [x1, hb, z0], C = [x1, hb, z1], Dd = [x0, hb, z1], E = [xc0, hf, 0], F = [xc1, hf, 0], G0 = [x0, yh, z0 * .38], G1 = [x0, yh, z1 * .38], H0 = [x1, yh, z0 * .38], H1 = [x1, yh, z1 * .38];
  q(A, E, F, B); q(C, F, E, Dd); // grands pans
  t(G0, E, A); t(Dd, E, G1); t(G1, E, G0); // demi-croupe ouest
  t(B, F, H0); t(H1, F, C); t(H0, F, H1); // demi-croupe est
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// pignon : triangle de bardage sous la demi-croupe
function pignon(D, hb, yh, x, s) { const g = new THREE.BufferGeometry(), z = D / 2, zz = z * .38; const P = [x, hb, -z, x, hb, z, x, yh, zz, x, hb, -z, x, yh, zz, x, yh, -zz]; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([-z / 3, hb / 3, z / 3, hb / 3, zz / 3, yh / 3, -z / 3, hb / 3, zz / 3, yh / 3, -zz / 3, yh / 3], 2)); if (s < 0) g.index = null; g.computeVertexNormals(); return g; }
// une ferme comtoise : maison d'habitation crépie, grange en bois, immense toit, tuyé, pont de grange
function ferme(L = 26, D = 17, H = 5.2, variante = 0) {
  const T = tex(), parts = { crepi: [], bois: [], tav: [], toit: [], fen: [], porte: [], sombre: [], pierre: [] }, hf = H + D * .36, yh = H + (hf - H) * .62;
  parts.crepi.push(boiteM(L * .45, H, D, -L * .275, H / 2, 0)); parts.bois.push(boiteM(L * .55, H, D, L * .225, H / 2, 0)); parts.pierre.push(boiteM(L + .2, .8, D + .2, 0, .4, 0));
  parts.tav.push(pignon(D, H, yh, -L / 2 - .02, 1).rotateY(0)); { const p = pignon(D, H, yh, 0, 1); p.rotateY(Math.PI); p.translate(L / 2 + .02, 0, 0); parts.tav.push(p); }
  parts.toit.push(toit(L, D, H - .1, hf, 1.4));
  // fenêtres à volets verts côté habitation (façade sud et pignon)
  for (let i = 0; i < 3; i++) for (const yy of [1.9, 4.0]) parts.fen.push(decal(1.6, 1.6, -L / 2 + 1.8 + i * 2.6, yy, D / 2 + .03, 0));
  for (let i = 0; i < 3; i++) parts.fen.push(decal(1.6, 1.6, -L / 2 - .03, 2.4, -D / 2 + 3 + i * 4, -Math.PI / 2));
  parts.porte.push(decal(4.6, 4.4, L * .25, 2.2, D / 2 + .04, 0)); parts.porte.push(decal(4.6, 4.4, L * .25, 2.2, -D / 2 - .04, Math.PI));
  // pont de grange (levée de terre) côté nord
  { const g = new THREE.BoxGeometry(5.2, 3.6, 7).translate(0, 0, 0); g.rotateX(-.45); g.translate(L * .25, .6, -D / 2 - 3.4); parts.pierre.push(g); }
  // tuyé : la grande cheminée de bois qui fume les saucisses de Morteau
  { const tx = -L * .12; parts.bois.push(boiteM(3, 3.2, 3, tx, hf - .4, 0)); parts.sombre.push(toit(2.2, 2.2, hf + 1.15, hf + 2.1, .5, .0).translate(tx, 0, 0)); }
  const out = new THREE.Group(), mats = { crepi: T.crepi, bois: T.bois, tav: T.tav, toit: variante % 3 === 2 ? T.tole : T.tuiles, fen: T.fen, porte: T.porte, sombre: T.sombre, pierre: T.pierre };
  for (const [k, L2] of Object.entries(parts)) if (L2.length) { const m = new THREE.Mesh(mergeGeometries(L2.map(g => g.index ? g.toNonIndexed() : g)), mats[k]); m.castShadow = m.receiveShadow = true; if (k === 'toit') m.material.side = THREE.DoubleSide; out.add(m); }
  return out;
}
// église au clocher comtois : bulbe à tuiles vernissées et lanternon
function eglise() {
  const T = tex(), G = new THREE.Group(), add = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  add(boiteM(22, 9, 11, 0, 4.5, 0), T.crepi); add(toit(22, 11, 8.9, 14.5, .6, 0), T.tuiles).material.side = THREE.DoubleSide;
  add(boiteM(6.5, 22, 6.5, -14, 11, 0), T.crepi); add(boiteM(6.9, .6, 6.9, -14, 22.2, 0), T.pierre);
  const prof = [[3.6, 0], [3.9, 1.2], [3.6, 2.6], [2.4, 3.6], [1.1, 4.2], [.9, 4.9], [1.5, 5.6], [1.2, 6.6], [.35, 7.4], [.25, 8.6], [.06, 9.6]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(prof, 24).translate(-14, 22.5, 0), T.bulbe);
  add(new THREE.BoxGeometry(.12, 1.4, .12).translate(-14, 32.6, 0), T.sombre); add(new THREE.BoxGeometry(.8, .12, .12).translate(-14, 32.9, 0), T.sombre);
  for (const s of [-1, 1]) add(decal(1.4, 3.2, -14 + s * 3.27, 17, 0, s * Math.PI / 2), T.porte);
  for (let i = 0; i < 4; i++) add(decal(1.6, 3.2, -6 + i * 4.5, 5, 5.53, 0), T.fen);
  return G;
}
// épicéa : étages de branches en cônes irréguliers ; érable : houppier en boules déformées
function epicea() {
  const L = [], c = new THREE.Color(); const tronc = new THREE.CylinderGeometry(.18, .32, 3, 6).translate(0, 1.5, 0); L.push(colore(tronc, 0x4a3626));
  for (let t = 0; t < 9; t++) { const k = t / 9, r = 2.7 * Math.pow(1 - k, .95) + .25, h = 3.2 - k * 1.2, g = new THREE.ConeGeometry(r, h, 9, 1, true); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getZ(i), p.getX(i)), j = 1 + .22 * Math.sin(a * 5 + t * 1.7); p.setX(i, p.getX(i) * j); p.setZ(i, p.getZ(i) * j); p.setY(i, p.getY(i) - .35 * j); } g.computeVertexNormals(); g.translate(0, 2.6 + t * 1.45 + h / 2, 0); L.push(colore(g, c.setHSL(.36 + R() * .02, .42, .11 + k * .07).getHex())); }
  return mergeGeometries(L);
}
function erable() { const L = [colore(new THREE.CylinderGeometry(.35, .55, 5, 7).translate(0, 2.5, 0), 0x4f4034)]; for (let i = 0; i < 7; i++) { const g = new THREE.IcosahedronGeometry(2.6 + R() * 1.6, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const s = 1 + (h2(p.getX(j) * 3 + i, p.getZ(j) * 3) - .5) * .35; p.setXYZ(j, p.getX(j) * s, p.getY(j) * s * .85, p.getZ(j) * s); } g.computeVertexNormals(); const a = i * 2.4, rr = i ? 2.6 : 0; g.translate(Math.cos(a) * rr, 7.5 + (i ? R() * 2 - .5 : 1.5), Math.sin(a) * rr); L.push(colore(g, new THREE.Color().setHSL(.25 + R() * .03, .45, .2 + R() * .06).getHex())); } return mergeGeometries(L); }
function colore(g, hex) { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = .85 + R() * .25; C[i * 3] = c.r * v; C[i * 3 + 1] = c.g * v; C[i * 3 + 2] = c.b * v; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }
function vacheGeo() { const L = []; const corps = new THREE.CapsuleGeometry(.62, 1.3, 4, 10).rotateZ(Math.PI / 2).translate(0, 1.25, 0); L.push(corps); L.push(new THREE.BoxGeometry(.46, .5, .62).translate(1.25, 1.42, 0)); for (const [x, z] of [[.6, .3], [.6, -.3], [-.6, .3], [-.6, -.3]]) L.push(new THREE.CylinderGeometry(.1, .09, .95, 6).translate(x, .48, z)); return mergeGeometries(L.map(g => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + 1.6) / 3.2; uv[i * 2 + 1] = (Math.atan2(p.getZ(i), p.getY(i) - 1.25) / 6.283 + .5); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; })); }
// panneau routier français : blanc, liseré rouge, nom du village
function panneau(nom, km) { const t = toile(512, 160, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8102e'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#111'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nom, w / 2, h / 2 + (km ? -18 : 0)); if (km) { g.font = 'bold 36px Arial'; g.fillText(km, w / 2, h / 2 + 40); } }); const G = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .75), new THREE.MeshStandardMaterial({ map: t, roughness: .5, side: 2 })); p.position.y = 2.3; const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.4, 6).translate(0, 1.2, 0), new THREE.MeshStandardMaterial({ color: 0x8a8f94, metalness: .6, roughness: .4 })); G.add(p, m); G.traverse(o => o.castShadow = true); return G; }

function modele(nom) { return import(`./d_${nom}.js`).then(({ default: D }) => { const b = Uint8Array.from(atob(D.g), c => c.charCodeAt(0)).buffer, n = D.h.nv, g = new THREE.BufferGeometry(); let o = 0; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, o, n * 3), 3)); o += n * 12; g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b, o, n * 2), 2)); o += n * 8; g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, o, n * 3), 3, true)); o += n * 3; o += o % 2; g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o, D.h.ni), 1)); const t = new THREE.TextureLoader().load(D.t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { g, m: new THREE.MeshStandardMaterial({ map: t, roughness: .85, envMapIntensity: .45 }) }; }); }
// pose des modèles 3D en instances ; en cas d'échec, on garde la version dessinée
function instances(piste, nom, L, repli) { modele(nom).then(({ g, m }) => { const I = new THREE.InstancedMesh(g, m, L.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V(0, 1, 0); L.forEach((p, k) => I.setMatrixAt(k, M4.compose(V(p[0], p[1], p[2]), q.setFromAxisAngle(Y, p[3]), V(p[4], p[4], p[4])))); I.castShadow = I.receiveShadow = true; piste.add(I); }).catch(() => repli && repli()); }
export function hautDoubs(ctx) {
  const { piste, hauteur, cx, cz, TP, TN, TT, N, HW } = ctx, qual = ctx.qual ?? 1, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V(0, 1, 0), c = new THREE.Color();
  const dPiste = (x, z) => { let b = 1e9; for (let i = 0; i < N; i += 6) { const p = TP[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
  const occupe = []; const libre = (x, z, r) => occupe.every(([a, b, rr]) => (a - x) ** 2 + (b - z) ** 2 > (r + rr) ** 2);
  // --- village : église et maisons serrées, au bord du plateau
  const FERMES = []; const vil = (() => { for (let k = 0; k < 60; k++) { const a = k * 2.399, r = 300 + (k % 6) * 25, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, d = dPiste(x, z); if (d > 70 && d < 160 && foret(x, z) < 0) return [x, z]; } return [cx + 420, cz]; })();
  { const e = eglise(), [x, z] = vil, d0 = Math.atan2(cz - z, cx - x); e.position.set(x, hauteur(x, z) - .4, z); e.rotation.y = -d0; piste.add(e); occupe.push([x, z, 24]);
    for (let i = 0; i < 9; i++) { const a = d0 + 1.2 + i * .62, r = 34 + (i % 3) * 16, fx = x + Math.cos(a) * r, fz = z + Math.sin(a) * r; if (dPiste(fx, fz) < 40 || !libre(fx, fz, 12)) continue; FERMES.push([fx, hauteur(fx, fz) - .4, fz, -a + (R() - .5) * .3, .62 + R() * .15]); occupe.push([fx, fz, 13]); } }
  // --- fermes isolées dans les pâtures, faîtage dans le sens de la pente
  for (let k = 0, n = 0; k < 400 && n < (qual ? 11 : 6); k++) { const x = cx + (R() - .5) * 1100, z = cz + (R() - .5) * 1100, d = dPiste(x, z); if (d < 55 || d > 380 || foret(x, z) > -.05 || !libre(x, z, 40)) continue; FERMES.push([x, hauteur(x, z) - .5, z, R() * 6.3, .95 + R() * .2]); occupe.push([x, z, 26]); n++; }
  instances(piste, 'ferme', FERMES, () => FERMES.forEach(([x, y, z, a, s], i) => { const f = ferme(24 * s, 16 * s, 5.2, i); f.position.set(x, y - .1, z); f.rotation.y = a; piste.add(f); }));
  // --- forêts d'épicéas et feuillus : cartes croisées tirées d'arbres modélisés (générateur ez-tree, licence MIT)
  const nMax = [5000, 13000, 20000][qual] || 13000, places = [];
  for (let e = 0; e < nMax * 7 && places.length < nMax; e++) { const x = cx + (R() - .5) * 2900, z = cz + (R() - .5) * 2900, f = foret(x, z); if (f < 0 || R() > f * 3 + .08) continue; const d = dPiste(x, z); if (d < 24 || !libre(x, z, 4)) continue; places.push([x, z, d, 0]); }
  const nPre = places.length; for (let e = 0; e < 8000 && places.length < nPre + 420; e++) { const x = cx + (R() - .5) * 1500, z = cz + (R() - .5) * 1500, d = dPiste(x, z); if (d < 28 || foret(x, z) > -.02 || !libre(x, z, 8)) continue; places.push([x, z, d, R() < .4 ? 1 : 0]); } // pré-bois : arbres isolés dans les pâtures
  import('./d_arbres.js').then(({ default: D }) => { const t = new THREE.TextureLoader().load(D.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: .42, side: THREE.DoubleSide, roughness: .92, envMapIntensity: .35 });
    const carte = v => { const L = []; for (const [k, r] of [['a', 0], ['b', Math.PI / 2]]) { const [u0, v0, u1, v1, ar] = v[k], g = new THREE.PlaneGeometry(ar, 1).translate(0, .5, 0).rotateY(r), uv = g.attributes.uv, nn = g.attributes.normal; for (let i = 0; i < uv.count; i++) { uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i)); nn.setXYZ(i, 0, 1, 0); } L.push(g); } return mergeGeometries(L); };
    const geos = D.v.map(carte), sap = D.v.map((v, i) => i).filter(i => D.v[i].t === 's'), feu = D.v.map((v, i) => i).filter(i => D.v[i].t === 'f');
    const lots = D.v.map(() => []); for (const p of places) lots[p[3] ? feu[Math.floor(R() * feu.length)] : sap[Math.floor(R() * sap.length)]].push(p);
    lots.forEach((L, i) => { if (!L.length) return; const I = new THREE.InstancedMesh(geos[i], mat, L.length); L.forEach(([x, z, d, ty], k) => { const h = ty ? 15 + R() * 8 : 21 + R() * 15; I.setMatrixAt(k, M4.compose(V(x, hauteur(x, z) - .5, z), q.setFromAxisAngle(Y, R() * 6.3), V(h, h, h))); I.setColorAt(k, c.setHSL(.3, .12, (ty ? .88 : .8) + R() * .2)); }); I.castShadow = true; I.receiveShadow = false; piste.add(I); (window.SANS_AO ||= []).push(I); });
  }).catch(e => console.warn('arbres', e));
  // --- clôtures de pâture (piquets de bois, deux fils) le long de la piste, au-delà des protections
  { const P = [], W = []; const pg = new THREE.CylinderGeometry(.06, .07, 1.3, 5); for (let i = 0; i < N; i += 2) { const sd = (Math.floor(i / 300) % 2) ? 1 : -1; if (Math.floor(i / 150) % 3 === 2) continue; const p = TP[i], n = TN[i], o = HW + 16, x = p.x + n.x * o * sd, z = p.z + n.z * o * sd, y = hauteur(x, z); if (i % 6 === 0) P.push(pg.clone().translate(x, y + .5, z)); W.push(x, y + .75, z, x, y + 1.05, z); }
    if (P.length) { const m = new THREE.Mesh(mergeGeometries(P), new THREE.MeshStandardMaterial({ color: 0x6b5644, roughness: .95 })); m.castShadow = true; piste.add(m); }
    const L = []; for (let k = 0; k + 6 < W.length; k += 6) L.push(W[k], W[k + 1], W[k + 2], W[k + 6], W[k + 7], W[k + 8], W[k + 3], W[k + 4], W[k + 5], W[k + 9], W[k + 10], W[k + 11]); const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); piste.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: 0x55575a, transparent: true, opacity: .55 }))); }
  // --- troupeaux de montbéliardes
  { const nv = qual ? 90 : 40, VA = []; let k = 0; for (let e = 0; e < 600 && k < nv; e++) { const x0 = cx + (R() - .5) * 1000, z0 = cz + (R() - .5) * 1000, d = dPiste(x0, z0); if (d < 34 || d > 300 || foret(x0, z0) > -.08 || !libre(x0, z0, 10)) continue; for (let j = 0; j < 7 && k < nv; j++) { const x = x0 + (R() - .5) * 26, z = z0 + (R() - .5) * 26; VA.push([x, hauteur(x, z) - .03, z, R() * 6.3, .92 + R() * .16]); k++; } }
    instances(piste, 'vache', VA, () => { const I = new THREE.InstancedMesh(vacheGeo(), tex().vache, VA.length); VA.forEach((p, j) => I.setMatrixAt(j, M4.compose(V(p[0], p[1], p[2]), q.setFromAxisAngle(Y, p[3]), V(1, 1, 1)))); I.castShadow = true; piste.add(I); }); }
  // --- panneaux : villages du Haut-Doubs
  { const noms = [['Pontarlier', '12 km'], ['Métabief', '8 km'], ['Mont d’Or', '1463 m'], ['Malbuisson', '5 km'], ['Mouthe', '19 km']]; noms.forEach(([n, k], j) => { const i = Math.floor((j + .5) / noms.length * N), p = TP[i], nn = TN[i], t = TT[i], o = HW + 9, s = j % 2 ? 1 : -1, x = p.x + nn.x * o * s, z = p.z + nn.z * o * s; const P = panneau(n, k); P.position.set(x, hauteur(x, z) - .1, z); P.rotation.y = Math.atan2(t.x, t.z) + Math.PI; piste.add(P); }); }
  return { village: vil };
}
