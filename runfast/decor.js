// Décors modélisés de Runfast : tribunes avec public, stands, glissières, murs de pneus, grillages, ville aux façades photo, lampadaires, arbres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import FAC from './d_fac.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const toile = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const SPONSORS = [['RUNFAST', '#e8261c', '#fff'], ['VELOCE', '#111', '#f5c400'], ['KORA PNEUS', '#1a4fa0', '#fff'], ['ATLAS HUILES', '#f4f1ea', '#c81d25'], ['NOVA', '#0b7a4b', '#fff'], ['MISTRAL', '#fff', '#1a4fa0'], ['ORION', '#2b2140', '#f0c8ff'], ['AZUR', '#0e8fd6', '#fff']];
let T = null; const NEONS_DEF = [['ラーメン', '#ff3b6b'], ['居酒屋', '#ffb02e'], ['カラオケ', '#3be8ff'], ['寿司', '#ff4d2e'], ['HÔTEL', '#7dff6b'], ['BAR', '#ff3bd8'], ['CINÉMA', '#ffe23b'], ['薬', '#3bff9a'], ['PIZZA', '#ff6a3b'], ['CAFÉ', '#5ab0ff'], ['ホテル', '#c07bff'], ['TABAC', '#ff3b3b']], NEON_COL = NEONS_DEF.map(x => x[1]);
function textures(TXA) {
  if (T) return T;
  const pub = toile(2048, 128, (g, w, h) => { const n = SPONSORS.length, bw = w / n; SPONSORS.forEach(([t, f, c], i) => { g.fillStyle = f; g.fillRect(i * bw, 0, bw, h); g.fillStyle = c; g.font = 'bold 70px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, i * bw + bw / 2, h / 2 + 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i * bw, h - 8, bw, 8); }); });
  const grille = toile(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#c9ccd0'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * w, 0); g.lineTo(k * w + w, h); g.stroke(); g.beginPath(); g.moveTo(k * w + w, 0); g.lineTo(k * w, h); g.stroke(); } });
  grille.colorSpace = THREE.SRGBColorSpace;
  const garages = toile(1024, 256, (g, w, h) => { g.fillStyle = '#d9dcdf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 256; g.fillStyle = ['#e8261c', '#1a4fa0', '#f5c400', '#0b7a4b'][i]; g.fillRect(x, 0, 256, 34); g.fillStyle = '#fff'; g.font = 'bold 26px Arial'; g.fillText(String(i + 1).padStart(2, '0'), x + 14, 26); g.fillStyle = '#2b2f35'; g.fillRect(x + 22, 52, 212, 204); for (let y = 56; y < h; y += 12) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 22, y, 212, 2); } g.fillStyle = '#9aa0a6'; g.fillRect(x + 250, 34, 6, h); } });
  const ombre = toile(64, 64, (g, w, h) => { const d = g.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, 'rgba(0,0,0,.55)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  const boutiques = [0, 1, 2, 3].map(k => toile(512, 336, (g, w, h) => {
    const coul = [['#7a1f1f', '#e9e1d4'], ['#1f4a7a', '#f2efe7'], ['#2f5d3a', '#efe9da'], ['#6b4a1f', '#f4ede0']][k], noms = [['CAFÉ DU PORT', 'TABAC'], ['BOULANGERIE', 'PRESSE'], ['PHARMACIE', 'FLEURS'], ['MARINE', 'HÔTEL']][k];
    g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = i * 256; g.fillStyle = '#3a3a3a'; g.fillRect(x + 8, 40, 240, 26); g.fillStyle = '#f4f1ea'; g.font = 'bold 21px Georgia, serif'; g.textAlign = 'center'; g.fillText(noms[i], x + 128, 61);
      for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? coul[0] : coul[1]; g.beginPath(); g.moveTo(x + 8 + s * 30, 70); g.lineTo(x + 38 + s * 30, 70); g.lineTo(x + 41 + s * 30, 108); g.lineTo(x + 5 + s * 30, 108); g.fill(); }
      const v = g.createLinearGradient(0, 112, 0, h); v.addColorStop(0, '#1d2630'); v.addColorStop(.5, '#3c4a57'); v.addColorStop(1, '#151b22'); g.fillStyle = v; g.fillRect(x + 14, 114, 150, h - 124); g.fillStyle = 'rgba(255,240,200,.25)'; for (let j = 0; j < 5; j++) g.fillRect(x + 22 + j * 28, 200 + (j % 2) * 30, 18, 50); g.fillStyle = '#4a3122'; g.fillRect(x + 176, 120, 66, h - 120); g.fillStyle = '#c9a04a'; g.fillRect(x + 230, 220, 5, 14); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.strokeRect(x + 14, 114, 150, h - 124); } }));
  const NEONS = NEONS_DEF; const _ = [['ラーメン', '#ff3b6b'], ['居酒屋', '#ffb02e'], ['カラオケ', '#3be8ff'], ['寿司', '#ff4d2e'], ['HÔTEL', '#7dff6b'], ['BAR', '#ff3bd8'], ['CINÉMA', '#ffe23b'], ['薬', '#3bff9a'], ['PIZZA', '#ff6a3b'], ['CAFÉ', '#5ab0ff'], ['ホテル', '#c07bff'], ['TABAC', '#ff3b3b']];
  const neons = NEONS.map(([txt, col]) => toile(128, 384, (g, w, h) => { g.fillStyle = '#0d0e12'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 5; g.shadowColor = col; g.shadowBlur = 14; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = [...txt], fs = Math.min(64, (h - 50) / ch.length); g.font = `bold ${fs}px "Noto Sans JP", "Yu Gothic", "Meiryo", Arial, sans-serif`; ch.forEach((c, i) => { g.shadowBlur = 18; g.fillStyle = col; g.fillText(c, w / 2, 30 + fs / 2 + i * fs * 1.05); g.shadowBlur = 0; g.fillStyle = '#fff8'; g.fillText(c, w / 2, 30 + fs / 2 + i * fs * 1.05); }); }));
  const vitrines = [0, 1, 2, 3].map(k => toile(512, 336, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = i * 256; g.fillStyle = '#ffd9a0'; g.fillRect(x + 14, 114, 150, h - 124); g.fillStyle = '#fff3e0'; g.fillRect(x + 8, 40, 240, 26); g.fillStyle = '#8a5a30'; g.fillRect(x + 186, 130, 46, h - 140); } }));
  const halo = toile(128, 128, (g, w, h) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,1)'); d.addColorStop(.35, 'rgba(255,190,120,.45)'); d.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  const facsN = Object.values(FAC.nuit).map(src => { const t = new THREE.TextureLoader().load(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }), facs = Object.values(FAC.jour).map(src => { const t = new THREE.TextureLoader().load(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const S = o => new THREE.MeshStandardMaterial({ envMapIntensity: .45, ...o });
  T = { pub, grille, garages, boutiques, facs, ombre, neons, halo,
    m: { beton: S({ color: 0xc4c0b8, map: TXA.beton, normalMap: TXA.betonN, roughness: .9 }), betonF: S({ color: 0x8e8a83, map: TXA.beton, normalMap: TXA.betonN, roughness: .95 }), acier: S({ color: 0xb9bdc2, metalness: .85, roughness: .32, side: 2, envMapIntensity: 1 }), acierF: S({ color: 0x3a3f46, metalness: .7, roughness: .45 }),
      toit: S({ color: 0xe9ebee, metalness: .5, roughness: .4, side: 2 }), siege: S({ roughness: .55 }), gens: S({ roughness: .8 }), pub: S({ map: pub, roughness: .55 }), grille: S({ map: grille, alphaTest: .5, side: 2, metalness: .6, roughness: .5, transparent: false }),
      pneu: S({ color: 0x1b1c1e, roughness: .85 }), bande: S({ roughness: .5 }), verre: new THREE.MeshPhysicalMaterial({ color: 0x1c2a36, metalness: .9, roughness: .04, envMapIntensity: 1.4 }), garages: S({ map: garages, roughness: .6 }), toitImm: S({ color: 0x6a6660, roughness: .95 }),
      lampe: S({ color: 0x30343a, metalness: .6, roughness: .4 }), lampeTete: S({ color: 0xfff3d6, emissive: 0xffe2a8, emissiveIntensity: 0, roughness: .3 }),
      tronc: S({ color: 0x4e3826, roughness: .95 }), sapin: S({ roughness: .9 }), feuillu: S({ roughness: .85, flatShading: true }),
      boutiques: boutiques.map((t, k) => S({ map: t, roughness: .6, emissiveMap: vitrines[k], emissive: 0xffffff, emissiveIntensity: 0 })), neons: neons.map(t => S({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5, roughness: .4 })), halo: new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }), facs: facs.map((t, k) => S({ map: t, roughness: .8, emissiveMap: facsN[k], emissive: 0xffffff, emissiveIntensity: 0 })) } };
  return T;
}
// --- lumière volumétrique : cônes additifs, plus denses au cœur et près de la source, visibles la nuit
export const CONE = new THREE.ShaderMaterial({ uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color(0xffd9a0) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying float vH; varying vec3 vN; varying vec3 vV; void main(){ vH = uv.y; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform float uOp; uniform vec3 uCol; varying float vH; varying vec3 vN; varying vec3 vV; void main(){ float d = dot(normalize(vN + 1e-5), normalize(vV + 1e-5)); float f = d * d; vec3 c = uCol * f * pow(clamp(vH, 0., 1.), 1.6) * uOp; if (any(isnan(c)) || any(isinf(c))) c = vec3(0.); gl_FragColor = vec4(clamp(c, 0., 4.), 1.); }' });
export const coneG = (r, h) => new THREE.ConeGeometry(r, h, 18, 1, true).translate(0, -h / 2, 0);
// --- géométries utilitaires
function cotes(w, d, y0, y1, su, sv) { // 4 faces verticales d'un pavé centré, UV en mètres / (su, sv)
  const P = [], N = [], U = [], I = []; const F = [[[-w / 2, d / 2], [w / 2, d / 2], [0, 0, 1]], [[w / 2, d / 2], [w / 2, -d / 2], [1, 0, 0]], [[w / 2, -d / 2], [-w / 2, -d / 2], [0, 0, -1]], [[-w / 2, -d / 2], [-w / 2, d / 2], [-1, 0, 0]]];
  for (const [a, b, n] of F) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = P.length / 3; P.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); for (let j = 0; j < 4; j++) N.push(...n); U.push(0, 0, L / su, 0, L / su, (y1 - y0) / sv, 0, (y1 - y0) / sv); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const boite = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tous = (o, f) => { o.traverse(x => { if (x.isMesh) f(x); }); return o; };
function lot() { const B = new Map(); return { add(mat, g) { if (!B.has(mat)) B.set(mat, []); B.get(mat).push(g); }, sortie(parent, ombre = true) { for (const [m, L] of B) { const g = mergeGeometries(L.map(x => x.index ? x : x), false); if (!g) continue; const me = new THREE.Mesh(g, m); me.castShadow = ombre && !m.alphaTest; me.receiveShadow = true; parent.add(me); L.forEach(x => x.dispose()); } } }; }
const sansIndex = g => g.index ? g.toNonIndexed() : g;

// --- tribune modélisée : gradins en béton, sièges, public animé, toit en porte-à-faux, panneaux, grillage
export function tribune(TXA, L = 70, rangs = 12, temps) {
  const { m } = textures(TXA), G = new THREE.Group(), lb = lot(), h = .42, p = .85;
  for (let r = 0; r < rangs; r++) lb.add(m.beton, boite(L, h * (r + 1), p, 0, h * (r + 1) / 2, r * p + p / 2));
  for (const s of [-1, 1]) lb.add(m.betonF, boite(.4, h * rangs + 1.2, rangs * p + .4, s * (L / 2 + .2), (h * rangs + 1.2) / 2, rangs * p / 2));
  lb.add(m.betonF, boite(L + .8, h * rangs + 1.4, .3, 0, (h * rangs + 1.4) / 2, rangs * p + .15));
  // toit : poteaux à l'arrière, poutres en porte-à-faux, couverture inclinée
  const H = h * rangs + 5.2, prof = rangs * p + 3;
  for (let x = -L / 2 + 2; x <= L / 2 - 2 + .01; x += (L - 4) / Math.round((L - 4) / 9)) { lb.add(m.acierF, boite(.35, H, .35, x, H / 2, rangs * p + .5)); const pou = boite(.18, .5, prof + 1, x, 0, 0); pou.rotateX(-.08); pou.translate(0, H + .1, rangs * p + .5 - prof / 2); lb.add(m.acierF, pou); const tir = boite(.08, .08, Math.hypot(prof * .6, 3.4)); tir.rotateX(Math.atan2(3.4, prof * .6)); tir.translate(x, H - 1.6, rangs * p + .5 - prof * .3); lb.add(m.acierF, tir); }
  const toit = boite(L + 2, .14, prof + 1.6); toit.rotateX(-.08); toit.translate(0, H + .45, rangs * p + .5 - prof / 2); lb.add(m.toit, toit);
  // panneaux publicitaires et grillage devant
  const pan = boite(L, 1, .08, 0, .5, -.6); pan.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v * L / 16; }); lb.add(m.pub, pan);
  const gr = new THREE.PlaneGeometry(L, 2.6).translate(0, 2.3, -.4); gr.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 2.6 / .12 : v * L / .12; }); m.grille.map.repeat.set(1, 1); lb.add(m.grille, gr);
  lb.sortie(G);
  // sièges et spectateurs (instances), le public bouge un peu
  const nS = Math.floor(L / .55), sg = mergeGeometries([boite(.46, .07, .42, 0, .42, 0), boite(.46, .42, .06, 0, .63, .19)]), sieges = new THREE.InstancedMesh(sg, m.siege, nS * rangs);
  const pg = mergeGeometries([sansIndex(new THREE.CapsuleGeometry(.19, .42, 3, 8).translate(0, .85, .02)), sansIndex(new THREE.BoxGeometry(.5, .14, .22).translate(0, 1.0, -.02))]);
  const gens = new THREE.InstancedMesh(pg, m.gens.clone(), nS * rangs), M = new THREE.Matrix4(), c = new THREE.Color(); let k = 0, n = 0; const blocs = [0xe8261c, 0x1a4fa0, 0xf4f1ea, 0x1a4fa0];
  for (let r = 0; r < rangs; r++) for (let i = 0; i < nS; i++) { const x = -L / 2 + .3 + i * .55, y = h * (r + 1), z = r * p + .35; M.makeTranslation(x, y, z); sieges.setMatrixAt(k, M); sieges.setColorAt(k, c.set(blocs[Math.floor(i / 12) % 4])); k++;
    if (Math.random() < .62) { M.makeRotationY((Math.random() - .5) * .5).setPosition(x, y + .05, z - .02); gens.setMatrixAt(n, M); { const hab = [0x1d2433, 0x111214, 0xe9e6df, 0x3a4f7a, 0x7a1f1f, 0x5b5f66, 0x2f4a2f, 0xd9b44a, 0xc8102e, 0x1a4fa0]; gens.setColorAt(n, c.set(hab[Math.floor(Math.random() * hab.length)]).offsetHSL(0, 0, (Math.random() - .5) * .08)); } n++; } }
  const tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8).translate(0, 1.33, 0), gens.material, n); const peau = [0xf1c9a5, 0xe0ac83, 0xc68863, 0x8d5a3b, 0x5c3a24, 0xf6d7bd]; for (let i = 0; i < n; i++) { gens.getMatrixAt(i, M); tetes.setMatrixAt(i, M); tetes.setColorAt(i, c.set(peau[(i * 7) % peau.length])); } tetes.castShadow = true; G.add(tetes);
  gens.count = n; gens.castShadow = true; sieges.receiveShadow = gens.receiveShadow = true;
  gens.material.onBeforeCompile = s => { s.uniforms.uT = temps; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = float(gl_InstanceID) * 1.7; transformed.y += max(0., sin(uT * 5. + ph)) * .035 * step(.5, fract(ph * .13)); transformed.x += sin(uT * 1.3 + ph) * .02;'); };
  G.add(sieges, gens); return G;
}
// --- bâtiment des stands : garages, étage vitré, toit-terrasse, enseigne
export function stands(TXA, L = 110) {
  const { m } = textures(TXA), G = new THREE.Group(), lb = lot();
  const ga = cotes(12, L, 0, 4.6, 1, 4.6); ga.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v / 6.4 * 1; }); lb.add(m.garages, ga);
  lb.add(m.verre, cotes(12.2, L + .2, 4.6, 8.4, 1, 1)); for (let z = -L / 2; z <= L / 2 + .01; z += 4) lb.add(m.acierF, boite(12.5, 3.8, .14, 0, 6.5, z));
  lb.add(m.beton, boite(13.4, .5, L + 1.4, 0, 4.75, 0)); lb.add(m.beton, boite(14.6, .6, L + 2.6, 0, 8.7, 0)); lb.add(m.toitImm, boite(12, .1, L, 0, 9.05, 0));
  const ens = boite(.2, 2.2, 26, -7.4, 11, 0); ens.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v * 1.6; }); lb.add(m.pub, ens); lb.add(m.acierF, boite(.3, 2.4, .3, -7.2, 9.8, -10)); lb.add(m.acierF, boite(.3, 2.4, .3, -7.2, 9.8, 10));
  lb.add(m.grille, (() => { const g = new THREE.PlaneGeometry(L, 1.1).rotateY(Math.PI / 2).translate(-7.3, 9.55, 0); g.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 1.1 / .12 : v * L / .12; }); return g; })());
  lb.sortie(G); return G;
}
// --- ville : immeubles aux façades photo, rez-de-chaussée commerçant, corniches, toits encombrés
export function ville(ctx) {
  const LU = ctx.lumieres = []; const { TP, TN, TT, N, SEG, HW, libre, piste, TXA } = ctx, { m } = textures(TXA), lb = lot(), M4 = new THREE.Matrix4(), rot = new THREE.Matrix4();
  let nb = 0; for (const s of [1, -1]) { let i = 0; while (i < N) { const fl = 2 + Math.floor(Math.random() * 6), Lb = 3.2 * (4 + Math.floor(Math.random() * 4)), D = 11 + Math.random() * 7, Hb = 4.2 + 3.2 * fl, ic = (i + Math.round(Lb / 2 / SEG)) % N;
      const p = TP[ic], n = TN[ic], t = TT[ic], o = HW + 4.2 + D / 2 + Math.random() * .25, x = p.x + n.x * o * s, z = p.z + n.z * o * s;
      if (libre(x, z, HW + 4 + Math.max(D, Lb) * .42)) { rot.makeRotationY(Math.atan2(t.x, t.z)); M4.copy(rot).setPosition(x, 0, z); const f = nb % m.facs.length, b = (nb * 7 + 3) % 4;
        const add = (mat, g) => { g.applyMatrix4(M4); lb.add(mat, sansIndex(g)); };
        add(m.boutiques[b], cotes(D, Lb, 0, 4.2, 6.4, 4.2)); LU.push({ p: V(-s * (D / 2 + 1.5), 2.6, 0).applyMatrix4(M4), c: new THREE.Color(0xffc890), i: 9 }); add(m.facs[f], cotes(D, Lb, 4.2, Hb, 6.4, 6.4)); add(m.beton, boite(D + .5, .45, Lb + .5, 0, Hb + .1, 0)); add(m.beton, boite(D + .25, .25, Lb + .25, 0, 4.25, 0)); add(m.toitImm, new THREE.PlaneGeometry(D, Lb).rotateX(-Math.PI / 2).translate(0, Hb + .34, 0));
        for (let q = 0, nq = 1 + Math.floor(Math.random() * 2.6); q < nq; q++) { const nz = (Math.random() - .5) * (Lb - 3), sh = 3.6 + Math.random() * 2.4, hy = 4.8 + Math.random() * Math.max(.5, Hb - 6 - sh), k = Math.floor(Math.random() * m.neons.length), fx = -s * (D / 2 + .95); add(m.neons[k], boite(1.4, sh, .14, fx, hy + sh / 2, nz)); LU.push({ p: V(fx, hy + sh / 2, nz).applyMatrix4(M4), c: new THREE.Color(NEON_COL[k]), i: 14 }); add(m.acierF, boite(.5, .08, .08, fx + s * .95, hy + sh - .2, nz)); add(m.acierF, boite(.5, .08, .08, fx + s * .95, hy + .2, nz)); }
        for (let q = 0; q < 2; q++) add(m.betonF, boite(1.4 + Math.random() * 2, 1 + Math.random() * 1.6, 1.4 + Math.random() * 2, (Math.random() - .5) * D * .6, Hb + 1, (Math.random() - .5) * Lb * .6)); nb++; }
      i += Math.max(3, Math.round(Lb / SEG)); } }
  lb.sortie(piste);
  // lampadaires à crosse
  const lg = mergeGeometries([sansIndex(new THREE.CylinderGeometry(.07, .11, 7.5, 8).translate(0, 3.75, 0)), sansIndex(boite(.08, .08, 1.6, 0, 7.45, -.75)), sansIndex(boite(.36, .16, .7, 0, 7.35, -1.45))]), L = new THREE.InstancedMesh(lg, m.lampe, 500);
  const tg = boite(.3, .04, .6, 0, 7.26, -1.45), Lt = new THREE.InstancedMesh(tg, m.lampeTete, 500), M = new THREE.Matrix4(); let j = 0;
  for (let i = 0; i < N && j < 500; i += 16) for (const s of [1, -1]) { const p = TP[i], n = TN[i]; M.makeRotationY(Math.atan2(n.x * s, n.z * s)).setPosition(p.x + n.x * (HW + 3.4) * s, .14, p.z + n.z * (HW + 3.4) * s); L.setMatrixAt(j, M); Lt.setMatrixAt(j, M); j++; }
  L.count = Lt.count = j; L.castShadow = true; piste.add(L, Lt); pietons(ctx, HW + 1.2, 200); for (let k = 0; k < j; k++) { L.getMatrixAt(k, M); LU.push({ p: V(0, 6.2, -1.45).applyMatrix4(M), c: new THREE.Color(0xffd6a0), i: 30 }); }
  const CO = new THREE.InstancedMesh(coneG(2.6, 7.1), CONE, j); for (let k = 0; k < j; k++) { L.getMatrixAt(k, M); const p = V().setFromMatrixPosition(M), dir = V(0, 0, -1).transformDirection(M); M.makeTranslation(p.x + dir.x * 1.45, 7.22, p.z + dir.z * 1.45); CO.setMatrixAt(k, M); } CO.layers.set(1); CO.renderOrder = 3; piste.add(CO);
  const H = new THREE.InstancedMesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), m.halo, j); for (let k = 0; k < j; k++) { L.getMatrixAt(k, M); const p = V().setFromMatrixPosition(M), dir = V(0, 0, -1).transformDirection(M); M.makeTranslation(p.x + dir.x * 1.6, .06, p.z + dir.z * 1.6); H.setMatrixAt(k, M); } H.layers.set(1); H.renderOrder = 2; piste.add(H);
  ctx.nuit = n => { m.lampeTete.emissiveIntensity = n ? 9 : 0; m.halo.opacity = n ? .55 : 0; m.boutiques.forEach(b => b.emissiveIntensity = n ? .32 : 0); m.neons.forEach(b => b.emissiveIntensity = n ? 7 : .5); m.facs.forEach(f => { f.color.setScalar(n ? .5 : 1); f.emissiveIntensity = n ? 2.2 : 0; }); };
}
// --- protections de piste : glissières (campagne), murs béton + grillage (ville), murs de pneus dans les virages
export function protections(ctx) {
  const { TP, TN, TT, TK, N, SEG, HW, piste, TXA, villeP } = ctx, { m } = textures(TXA), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V(0, 1, 0);
  const bande = (off, prof, mat, vs = 1) => { const P = [], U = [], I = []; for (let i = 0; i <= N; i++) { const k = i % N, p = TP[k], n = TN[k], v = i * SEG / vs; prof.forEach(([o, y], j) => { P.push(p.x + n.x * (off + o), p.y + y, p.z + n.z * (off + o)); U.push(j / (prof.length - 1), v); }); if (i < N) for (let j = 0; j < prof.length - 1; j++) { const a = i * prof.length + j, b = a + prof.length; I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const me = new THREE.Mesh(g, mat); me.castShadow = me.receiveShadow = true; piste.add(me); return me; };
  if (villeP) {
    const o = HW + .3, g = boite(1, .95, .6), I = new THREE.InstancedMesh(g, m.beton, Math.ceil(N / 2) * 2); let k = 0;
    for (let i = 0; i < N; i += 2) for (const s of [1, -1]) { const p = TP[i]; M.compose(V(p.x + TN[i].x * (o + .3) * s, p.y + .475, p.z + TN[i].z * (o + .3) * s), q.setFromAxisAngle(Y, Math.atan2(TT[i].x, TT[i].z) + Math.PI / 2), V(SEG * 2.02, 1, 1)); I.setMatrixAt(k, M); I.setColorAt(k, new THREE.Color((i / 2) % 14 < 11 ? 0xf2efe8 : (i / 2) % 28 < 14 ? 0xe8261c : 0x1a4fa0)); k++; }
    I.castShadow = I.receiveShadow = true; piste.add(I);
    for (const s of [1, -1]) { const gr = bande(s * (o + .5), [[0, .95], [0, 4.2]], m.grille, .12); gr.geometry.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v * 3.25 / .12; }); gr.castShadow = false; }
    const po = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .06, 3.4, 6).translate(0, 2.55, 0), m.acierF, Math.ceil(N / 3) * 2); k = 0; for (let i = 0; i < N; i += 3) for (const s of [1, -1]) { const p = TP[i]; M.makeTranslation(p.x + TN[i].x * (o + .55) * s, p.y, p.z + TN[i].z * (o + .55) * s); po.setMatrixAt(k++, M); } piste.add(po);
    return;
  }
  const o = HW + 7.2; for (const s of [1, -1]) bande(s * o, [[0, .45], [s * .07, .55], [0, .63], [s * .07, .72], [0, .8]], m.acier, 4);
  const po = new THREE.InstancedMesh(boite(.12, .8, .12, 0, .4, 0), m.acierF, Math.ceil(N / 2) * 2); let k = 0; for (let i = 0; i < N; i += 2) for (const s of [1, -1]) { const p = TP[i]; M.makeTranslation(p.x + TN[i].x * (o + .14) * s, p.y, p.z + TN[i].z * (o + .14) * s); po.setMatrixAt(k++, M); } po.castShadow = true; piste.add(po);
  // murs de pneus devant la glissière, là où ça tourne fort
  const pg = new THREE.CylinderGeometry(.34, .34, .95, 10).translate(0, .475, 0), P = new THREE.InstancedMesh(pg, m.pneu, 6000), B = new THREE.InstancedMesh(boite(1, .7, .04, 0, .5, 0), m.bande, 3000); let np = 0, nb = 0;
  for (let i = 0; i < N; i += 1) { if (TK[i] < .012) continue; for (const s of [1, -1]) { const p = TP[i], n = TN[i], t = TT[i]; const p2 = TP[(i + 1) % N], ns = Math.max(1, Math.ceil(SEG / .7)); for (let u = 0; u < ns; u++) { const f = u / ns, px = p.x + (p2.x - p.x) * f, pz = p.z + (p2.z - p.z) * f, py = p.y + (p2.y - p.y) * f; for (let r = 0; r < 2; r++) { const oo = o - .45 - r * .66; if (np < 6000) { M.makeTranslation(px + n.x * oo * s, py, pz + n.z * oo * s); P.setMatrixAt(np++, M); } } }
      if (i % 2 === 0 && nb < 3000) { const oo = o - 1.48; M.compose(V(p.x + n.x * oo * s, p.y, p.z + n.z * oo * s), q.setFromAxisAngle(Y, Math.atan2(t.x, t.z) + Math.PI / 2), V(SEG * 2.02, 1, 1)); B.setMatrixAt(nb, M); B.setColorAt(nb, new THREE.Color((i / 2) % 6 < 3 ? 0xe8261c : 0xf4f1ea)); nb++; } } }
  P.count = np; B.count = nb; P.castShadow = B.castShadow = true; piste.add(P, B);
  ctx.panneaux = bande; // pour les panneaux le long des lignes droites
}
// --- arbres : cartes croisées aux feuillages dessinés (feuillus et sapins), ombres découpées
export function arbres(ctx, n = 1500) {
  const { piste, hauteur, libre, cx, cz, TXA } = ctx, M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const carte = (w, h) => { const L = []; for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(k * Math.PI / 3); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); L.push(g); } return mergeGeometries(L); };
  const mat = t => new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: 2, roughness: .9, envMapIntensity: .35 });
  const F = new THREE.InstancedMesh(carte(7.5, 11), mat(TXA.feuillu), n), S = new THREE.InstancedMesh(carte(8, 15), mat(TXA.sapin), n); let kf = 0, ks = 0, essais = 0;
  while (kf + ks < n && essais++ < n * 8) { const x = (Math.random() - .5) * 1500 + cx, z = (Math.random() - .5) * 1500 + cz; if (!libre(x, z, 30)) continue; const s = .65 + Math.random() * .7; M.compose(V(x, hauteur(x, z) - .35, z), q.setFromAxisAngle(V(0, 1, 0), Math.random() * 6.3), V(s, s * (.85 + Math.random() * .35), s));
    const T = Math.random() < .55 ? S : F, k = T === S ? ks++ : kf++; T.setMatrixAt(k, M); T.setColorAt(k, c.setHSL(.25 + Math.random() * .08, .2 + Math.random() * .25, .8 + Math.random() * .18)); }
  F.count = kf; S.count = ks; F.castShadow = S.castShadow = true; F.receiveShadow = S.receiveShadow = true; piste.add(F, S);
}

// --- piétons sous parapluie qui marchent sur les trottoirs (animés dans le shader)
export function pietons(ctx, off, n = 260) {
  const { TP, TN, TT, N, piste } = ctx, M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const corps = mergeGeometries([sansIndex(new THREE.CapsuleGeometry(.2, .9, 3, 8).translate(0, .85, 0)), sansIndex(new THREE.SphereGeometry(.12, 8, 6).translate(0, 1.62, 0))]), para = new THREE.ConeGeometry(.6, .28, 10, 1, true).translate(0, 2.1, 0), manche = new THREE.CylinderGeometry(.012, .012, .7, 4).translate(.08, 1.75, 0);
  const anim = m => { m.onBeforeCompile = s => { s.uniforms.uT = ctx.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = float(gl_InstanceID) * 2.31; float sp = .9 + fract(ph) * .7; transformed.z += mod(uT * sp + ph * 5., 14.) - 7.; transformed.y += abs(sin(uT * sp * 5. + ph)) * .03;'); }; return m; };
  const mc = anim(new THREE.MeshStandardMaterial({ roughness: .8 })), mp = anim(new THREE.MeshStandardMaterial({ roughness: .4, side: 2, metalness: .1 })), mm = anim(new THREE.MeshStandardMaterial({ color: 0x222222 }));
  const A = new THREE.InstancedMesh(corps, mc, n), B = new THREE.InstancedMesh(para, mp, n), C2 = new THREE.InstancedMesh(manche, mm, n); let k = 0; const hab = [0x1d2433, 0x111214, 0x3a3f46, 0x5b4632, 0x2b3a55, 0x6b6f75], par = [0x111111, 0x1a1a2a, 0xd9dde3, 0xc81d25, 0x1a4fa0, 0xe8b417, 0x2f8f5a, 0xf2f2ee];
  for (let i = 0; i < N && k < n; i += 9) for (const s of [1, -1]) { if (Math.random() < .45 || k >= n) continue; const p = TP[i], nn = TN[i], t = TT[i], o = off + Math.random() * 1.6, dir = Math.random() < .5 ? 0 : Math.PI; M.compose(V(p.x + nn.x * o * s, .15, p.z + nn.z * o * s), q.setFromAxisAngle(V(0, 1, 0), Math.atan2(t.x, t.z) + dir), V(1, .92 + Math.random() * .16, 1));
    A.setMatrixAt(k, M); B.setMatrixAt(k, M); C2.setMatrixAt(k, M); A.setColorAt(k, c.set(hab[k % hab.length])); B.setColorAt(k, c.set(par[(k * 3) % par.length])); k++; }
  A.count = B.count = C2.count = k; A.castShadow = B.castShadow = true; piste.add(A, B, C2);
}
// --- mobilier urbain : distributeurs éclairés, poubelles, vélos, plots, abribus
function mobilier(ctx, D) {
  const { TP, TN, TT, N, HW, piste, TXA } = ctx, { m } = textures(TXA), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V(0, 1, 0), LU = ctx.lumieres || [];
  const distT = toile(256, 448, (g, w, h) => { g.fillStyle = '#e8ecef'; g.fillRect(0, 0, w, h); g.fillStyle = '#c81d25'; g.fillRect(0, 0, w, 60); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.fillText('DRINKS', 52, 44); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.fillStyle = ['#c81d25', '#1a4fa0', '#e8b417', '#2f8f5a', '#f2f2ee', '#ff6a3b'][(r * 5 + c) % 6]; g.fillRect(18 + c * 46, 80 + r * 62, 30, 46); g.fillStyle = '#333'; g.fillRect(18 + c * 46, 128 + r * 62, 30, 6); } g.fillStyle = '#1b1d22'; g.fillRect(30, 350, 196, 70); });
  const mDist = new THREE.MeshStandardMaterial({ map: distT, emissiveMap: distT, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .4 }), mDistC = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: .4, metalness: .3 });
  const parts = { dist: [], distC: [], pou: [], plot: [], velo: [], abri: [], abriV: [] };
  const met = (L, g, M4) => { const c = g.clone(); c.applyMatrix4(M4); L.push(sansIndex(c)); };
  const gD = boite(1, 1.85, .8, 0, .925, 0), gDf = new THREE.PlaneGeometry(.92, 1.6).translate(0, 1, -.405).rotateY(Math.PI), gP = new THREE.CylinderGeometry(.28, .25, .95, 10).translate(0, .475, 0), gPl = new THREE.CylinderGeometry(.07, .07, .9, 8).translate(0, .45, 0);
  const gV = mergeGeometries([sansIndex(new THREE.TorusGeometry(.33, .03, 6, 16).rotateY(Math.PI / 2).translate(0, .33, -.52)), sansIndex(new THREE.TorusGeometry(.33, .03, 6, 16).rotateY(Math.PI / 2).translate(0, .33, .52)), sansIndex(boite(.04, .04, 1.0, 0, .62, 0)), sansIndex(boite(.04, .55, .04, 0, .6, -.2)), sansIndex(boite(.5, .04, .04, 0, 1.0, .45))]);
  const gA = mergeGeometries([sansIndex(boite(3.6, .1, 1.6, 0, 2.6, 0)), sansIndex(boite(.08, 2.6, .08, -1.75, 1.3, .75)), sansIndex(boite(.08, 2.6, .08, 1.75, 1.3, .75)), sansIndex(boite(3.4, .45, .5, 0, .45, .55))]), gAv = boite(3.4, 2.2, .05, 0, 1.35, .78);
  for (let i = 5; i < N; i += 11) for (const s of [1, -1]) { const p = TP[i], n = TN[i], t = TT[i], r = Math.random(); const at = (o, rotY = 0) => { M.compose(V(p.x + n.x * o * s, .15, p.z + n.z * o * s), q.setFromAxisAngle(Y, Math.atan2(t.x, t.z) + rotY), V(1, 1, 1)); return M; };
    if (r < .22) { const M4 = at(HW + 4.6, s > 0 ? -Math.PI / 2 : Math.PI / 2).clone(); met(parts.distC, gD, M4); met(parts.dist, gDf, M4); LU.push({ p: V(0, 1.2, -1).applyMatrix4(M4), c: new THREE.Color(0xe8f0ff), i: 5 }); }
    else if (r < .45) met(parts.pou, gP, at(HW + .7));
    else if (r < .62) for (let k = 0; k < 3; k++) met(parts.velo, gV, at(HW + 4.2 - k * .05, .35 + k * .05).clone().multiply(new THREE.Matrix4().makeTranslation(k * .7 - .7, 0, 0)));
    else if (r < .7) { const M4 = at(HW + 3.6, s > 0 ? Math.PI / 2 : -Math.PI / 2).clone(); met(parts.abri, gA, M4); met(parts.abriV, gAv, M4); }
    if (i % 22 === 5) for (let k = -2; k <= 2; k++) met(parts.plot, gPl, at(HW + .45).clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, k * 1.4))); }
  const mat = { dist: mDist, distC: mDistC, pou: m.lampe, plot: m.acierF, velo: m.acierF, abri: m.acierF, abriV: new THREE.MeshPhysicalMaterial({ color: 0xaab8c4, transparent: true, opacity: .35, roughness: .05, metalness: .1 }) };
  for (const [k, L] of Object.entries(parts)) if (L.length) { const me = new THREE.Mesh(mergeGeometries(L), mat[k]); me.castShadow = k !== 'abriV'; me.receiveShadow = true; piste.add(me); }
  ctx.mobNuit = n => { mDist.emissiveIntensity = n ? 1.6 : .2; };
  // voitures garées le long du trottoir : obstacles réels (collisions)
  ctx.garees = []; const TK = ctx.TK; for (let i = 60; i < N; i += 55) for (const s of [1, -1]) { if (Math.random() < .45) continue; let droit = true; for (let j = -40; j <= 40; j += 4) if (TK[(i + j + N) % N] > .003) { droit = false; break; } if (!droit) continue; const p = TP[i], n = TN[i], t = TT[i], o = HW - 1.1; ctx.garees.push({ i, s, x: p.x + n.x * o * s, z: p.z + n.z * o * s, yaw: Math.atan2(t.x, t.z) + (Math.random() < .5 ? 0 : Math.PI), col: [0x1b1d22, 0xd9dde3, 0x5b5f66, 0x2b3a55, 0x7a1f1f, 0xe9e6df][Math.floor(Math.random() * 6)] }); }
}
// ---------- Néo-Port : boulevard de nuit d'après les images Gemini (façades entières, néons, cerisiers, panorama) ----------
const VILLES = {}; const chargeV = f => VILLES[f] ||= import(`./${f}.js`).then(m => m.default).catch(() => null);
export async function neo(ctx, fichier = 'd_gem') { const D = await chargeV(fichier); if (D) rueNuit(ctx, D); }
function rueNuit(ctx, D) { const LU = ctx.lumieres = []; const CELL = [0xff3b9a, 0x3be8ff, 0xffd23b, 0x3bff7a, 0xff3b3b, 0xb05bff, 0xff8a2e, 0x3b7bff]; const { TP, TN, TT, N, SEG, HW, libre, piste, TXA, cx, cz } = ctx, { m } = textures(TXA), lb = lot(), M4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), M = new THREE.Matrix4();
  const tx = (src, srgb = true) => { const t = new THREE.TextureLoader().load(src); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
  const facs = D.facs.map((s, k) => new THREE.MeshStandardMaterial({ map: tx(s), emissiveMap: tx(D.facsE[k]), emissive: 0xffffff, emissiveIntensity: 2.4, roughness: .7, envMapIntensity: .3 }));
  const cotesM = new THREE.MeshStandardMaterial({ color: 0x2a2c31, map: TXA.beton, roughness: .9, envMapIntensity: .3 });
  // immeubles : la façade Gemini entière sur la face qui donne sur la rue
  const AWN = [0x8a1f1f, 0x1f3f6a, 0x2f5d3a, 0x6b4a1f, 0x3a3a3a, 0xc9b27a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .85, side: 2, envMapIntensity: .3 }));
  let nb = 0; for (const s of [1, -1]) { let i = 0; while (i < N) { const W = 13 + Math.random() * 5, H = W * (1 + Math.random() * .15), Dp = 12 + Math.random() * 6, ic = (i + Math.round(W / 2 / SEG)) % N, p = TP[ic], n = TN[ic], t = TT[ic], o = HW + 5.2 + Dp / 2, x = p.x + n.x * o * s, z = p.z + n.z * o * s;
      if (libre(x, z, HW + 5 + Math.max(W, Dp) * .42)) { rot.makeRotationY(Math.atan2(t.x, t.z)); M4.copy(rot).setPosition(x, 0, z); const f = facs[nb % facs.length];
        const fr = new THREE.PlaneGeometry(W, H).translate(0, H / 2, 0).rotateY(-s * Math.PI / 2).translate(-s * (Dp / 2 + .06), 0, 0); fr.applyMatrix4(M4); lb.add(f, sansIndex(fr));
        if (Math.random() < .7) { const aw = W * (.45 + Math.random() * .4), ay = H * .205, k = Math.floor(Math.random() * AWN.length), g = boite(aw, .08, 1.5, 0, 0, 0); g.rotateX(.32); g.rotateY(-s * Math.PI / 2); g.translate(-s * (Dp / 2 + .8), ay, (Math.random() - .5) * (W - aw)); g.applyMatrix4(M4); lb.add(AWN[k], sansIndex(g)); }
        LU.push({ p: V(-s * (Dp / 2 + 1.6), 2.8, 0).applyMatrix4(M4), c: new THREE.Color(0xffc68a), i: 10 });
        const c = cotes(Dp, W, 0, H, Dp * 1.4, H); c.applyMatrix4(M4); lb.add(f, sansIndex(c)); const tp = new THREE.PlaneGeometry(Dp, W).rotateX(-Math.PI / 2).translate(0, H, 0); tp.applyMatrix4(M4); lb.add(cotesM, sansIndex(tp)); nb++; }
      i += Math.max(4, Math.round((W + .3) / SEG)); } }
  lb.sortie(piste);
  // arbres (cerisiers et feuillus) sur les trottoirs, poteaux électriques et câbles, feux tricolores
  const carte = (w, h) => { const L = []; for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(k * Math.PI / 2); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); L.push(g); } return mergeGeometries(L); };
  const am = src => new THREE.MeshStandardMaterial({ map: tx(src), alphaTest: .4, side: 2, roughness: .9, envMapIntensity: .2, emissive: 0x3a2a24, emissiveIntensity: .6 });
  const LA = D.arbres || [D.sakura, D.arbre].filter(Boolean), SK = new THREE.InstancedMesh(carte(9, 9), am(LA[0]), 400), AR = new THREE.InstancedMesh(carte(9, 9), am(LA[1] || LA[0]), 400); let ks = 0, ka = 0; const pArbre = D.pArbre ?? .5;
  const poteau = mergeGeometries([sansIndex(new THREE.CylinderGeometry(.16, .2, 10, 8).translate(0, 5, 0)), sansIndex(boite(2.2, .12, .12, 0, 9.2, 0)), sansIndex(boite(.5, .7, .5, .3, 8.3, 0))]), PO = new THREE.InstancedMesh(poteau, m.lampe, 300); let kp = 0; const fils = [];
  const feu = mergeGeometries([sansIndex(new THREE.CylinderGeometry(.09, .09, 5.5, 8).translate(0, 2.75, 0)), sansIndex(boite(.12, .12, 4, 0, 5.4, -2)), sansIndex(boite(.4, 1.1, .3, 0, 5.1, -3.8))]), FE = new THREE.InstancedMesh(feu, m.lampe, 80), FL = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 8, 6).translate(0, 5.4, -3.98), new THREE.MeshStandardMaterial({ color: 0x113311, emissive: 0x30ff60, emissiveIntensity: 6 }), 80); let kf = 0;
  for (let i = 0; i < N; i += 7) for (const s of [1, -1]) { const p = TP[i], n = TN[i], o = HW + 1.6, x = p.x + n.x * o * s, z = p.z + n.z * o * s;
    if (i % 14 === 0 && LA.length && Math.random() < (D.densArbres ?? 1)) { const sc = .9 + Math.random() * .5; M.compose(V(x, .15, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.random() * 3), V(sc, sc, sc)); if (Math.random() < pArbre) { if (ks < 400) SK.setMatrixAt(ks++, M); } else if (ka < 400) AR.setMatrixAt(ka++, M); }
    if (i % 21 === 0 && kp < 300) { const o2 = HW + 3.8, x2 = p.x + n.x * o2 * s, z2 = p.z + n.z * o2 * s; M.makeRotationY(Math.atan2(n.x, n.z)).setPosition(x2, .15, z2); PO.setMatrixAt(kp++, M); fils.push([x2, z2, s, i]); }
    if (i % 140 === 70 && kf < 80) { const o3 = HW + .9; M.makeRotationY(Math.atan2(n.x * s, n.z * s)).setPosition(p.x + n.x * o3 * s, .15, p.z + n.z * o3 * s); FE.setMatrixAt(kf, M); FL.setMatrixAt(kf, M); kf++; } }
  SK.count = ks; AR.count = ka; PO.count = kp; FE.count = FL.count = kf; SK.castShadow = AR.castShadow = PO.castShadow = true; piste.add(SK, AR, PO, FE, FL);
  { const P = []; const bySide = { 1: fils.filter(f => f[2] === 1), '-1': fils.filter(f => f[2] === -1) };
    for (const L of Object.values(bySide)) for (let k = 0; k < L.length - 1; k++) { const [x1, z1] = L[k], [x2, z2] = L[k + 1]; if (Math.hypot(x2 - x1, z2 - z1) > 60) continue; for (const h of [9.1, 8.6, 8.1]) for (let j = 0; j < 8; j++) { const a = j / 8, b = (j + 1) / 8, sa = Math.sin(a * Math.PI) * .7, sb = Math.sin(b * Math.PI) * .7; P.push(x1 + (x2 - x1) * a, h - sa, z1 + (z2 - z1) * a, x1 + (x2 - x1) * b, h - sb, z1 + (z2 - z1) * b); } }
    for (let k = 0; k < Math.min(bySide[1].length, bySide['-1'].length); k += 3) { const [x1, z1] = bySide[1][k], [x2, z2] = bySide['-1'][k]; if (Math.hypot(x2 - x1, z2 - z1) > 40) continue; for (let j = 0; j < 10; j++) { const a = j / 10, b = (j + 1) / 10; P.push(x1 + (x2 - x1) * a, 9 - Math.sin(a * Math.PI) * 1.1, z1 + (z2 - z1) * a, x1 + (x2 - x1) * b, 9 - Math.sin(b * Math.PI) * 1.1, z1 + (z2 - z1) * b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); piste.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x0b0c0e }))); }
  // panorama de la ville au loin, dans la brume
  { const t = tx(D.pano), r = 950, g = new THREE.CylinderGeometry(r, r, 2 * Math.PI * r / 6 * .5625, 64, 1, true); t.wrapS = THREE.RepeatWrapping; t.repeat.set(-6, 1); const c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: 1, fog: false, color: 0x9aa4b4 })); c.position.set(cx, g.parameters.height / 2 - 70, cz); piste.add(c); }
  // enseignes néon (planche Gemini 4 x 2) en lames sur les façades et au-dessus des trottoirs
  if (D.neons) { const t = tx(D.neons), nm = new THREE.MeshStandardMaterial({ color: 0x000000, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 5, roughness: .4 }), L = [];
    for (let i = 3; i < N; i += 9) for (const s of [1, -1]) { if (Math.random() < .35) continue; const p = TP[i], n = TN[i], t2 = TT[i], o = HW + 4.4, cell = Math.floor(Math.random() * 8), cu = cell % 4, cv = Math.floor(cell / 4), hh = 3.4 + Math.random() * 2.5, y0 = 3.5 + Math.random() * 6;
      const g = new THREE.BoxGeometry(.12, hh, 1.1), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (cu + .08 + uv.getX(k) * .84) / 4, 1 - (cv + .04 + (1 - uv.getY(k)) * .92) / 2); g.rotateY(Math.PI / 2).translate(0, y0 + hh / 2, 0);
      rot.makeRotationY(Math.atan2(t2.x, t2.z)); g.applyMatrix4(rot); g.translate(p.x + n.x * o * s, 0, p.z + n.z * o * s); L.push(sansIndex(g)); LU.push({ p: V(p.x + n.x * (o - .8) * s, y0 + hh / 2, p.z + n.z * (o - .8) * s), c: new THREE.Color(CELL[cell]), i: 16 }); }
    if (L.length) { const me = new THREE.Mesh(mergeGeometries(L), nm); piste.add(me); } ctx.neonsNeo = nm; }
  // lampadaires à crosse et halos sur la chaussée
  { const lg = mergeGeometries([sansIndex(new THREE.CylinderGeometry(.08, .12, 8, 8).translate(0, 4, 0)), sansIndex(boite(.08, .08, 2.2, 0, 7.95, -1.05)), sansIndex(boite(.4, .16, .8, 0, 7.85, -2.0))]), L = new THREE.InstancedMesh(lg, m.lampe, 300), Lt = new THREE.InstancedMesh(boite(.34, .04, .7, 0, 7.76, -2.0), m.lampeTete, 300), H = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), m.halo, 300); let j = 0;
    for (let i = 10; i < N && j < 300; i += 24) for (const s of [1, -1]) { const p = TP[i], n = TN[i]; M.makeRotationY(Math.atan2(n.x * s, n.z * s)).setPosition(p.x + n.x * (HW + .9) * s, .15, p.z + n.z * (HW + .9) * s); L.setMatrixAt(j, M); Lt.setMatrixAt(j, M); M.makeTranslation(p.x + n.x * (HW - 1.2) * s, .06, p.z + n.z * (HW - 1.2) * s); H.setMatrixAt(j, M); j++; }
    L.count = Lt.count = H.count = j; L.castShadow = true; H.layers.set(1); H.renderOrder = 2; piste.add(L, Lt, H); for (let k = 0; k < j; k++) { L.getMatrixAt(k, M); LU.push({ p: V(0, 6.6, -2).applyMatrix4(M), c: new THREE.Color(0xffd6a0), i: 34 }); }
    const CO = new THREE.InstancedMesh(coneG(3, 7.6), CONE, j); for (let k = 0; k < j; k++) { L.getMatrixAt(k, M); const p = V().setFromMatrixPosition(M), dir = V(0, 0, -1).transformDirection(M); M.makeTranslation(p.x + dir.x * 2, 7.72, p.z + dir.z * 2); CO.setMatrixAt(k, M); } CO.layers.set(1); CO.renderOrder = 3; piste.add(CO); }
  pietons(ctx, HW + 2.2); mobilier(ctx, D); ctx.vapeur = []; for (let i = 30; i < N; i += 150) { const p = TP[i], n = TN[i], o = (Math.random() - .5) * HW * 1.4; ctx.vapeur.push([p.x + n.x * o, p.z + n.z * o]); }
  ctx.neoNuit = n => { if (ctx.mobNuit) ctx.mobNuit(n); m.lampeTete.emissiveIntensity = n ? 9 : 0; m.halo.opacity = n ? .26 : 0; facs.forEach(f => { f.emissiveIntensity = n ? 2.2 : .1; f.color.setScalar(n ? .9 : 1); }); if (ctx.neonsNeo) ctx.neonsNeo.emissiveIntensity = n ? 5 : .6; };
}
