import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import blocks from "./build.json";
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.06, 220),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
scene.background = new T.Color(0xaddafa);
scene.fog = new T.FogExp2(0xffefda, 0.012);
const sun = new T.DirectionalLight(0xffe2ba, 2.25);
sun.target.position.set(92, 0, -59);
sun.position.set(122, 48, -80);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -37,
  right: 37,
  top: 37,
  bottom: -37,
  far: 130,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.035;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
scene.add(sun, sun.target, new T.HemisphereLight(0xe6f4ff, 0xe7c8aa, 1.65));
export const pick = <A>(a: A[]) => a[Math.floor(Math.random() * a.length)];
export const group = (p: T.Object3D, x = 0, y = 0, z = 0) => {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
};
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 12, 9),
  leaf = new T.DodecahedronGeometry(0.52),
  materials = new Map();
export const dark = 0x202934,
  steel = 0x778590,
  white = 0xf9f4e8;
export function box(
  g: T.Object3D,
  c: any,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  geo: T.BufferGeometry = cube,
) {
  if (!materials.has(c))
    materials.set(
      c,
      c.isMaterial ? c : new T.MeshStandardMaterial({ color: c }),
    );
  let m = new T.Mesh(geo, materials.get(c));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
export function oval(...a: Parameters<typeof box>) {
  a[8] = sphere;
  return box(...a);
}
export function label(
  g: T.Object3D,
  s: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg = "#102d49",
  fg = "#ffdd84",
  rot = Math.PI / 2,
) {
  let a = document.createElement("canvas");
  a.width = 1024;
  a.height = Math.max(72, (1024 * h) / w);
  let ctx = a.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, a.width, a.height);
  ctx.font = "bold " + a.height * 0.67 + "px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = fg;
  ctx.fillText(s, 512, a.height * 0.53, 965);
  let map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  let m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  m.rotation.y = rot;
  m.position.set(x, y, z);
  g.add(m);
}
export function batch(g: T.Group) {
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert(),
    a: T.BufferGeometry[] = [];
  g.traverse((m) => {
    if (!(m instanceof T.Mesh) || m.material.map) return;
    let b = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    b.applyMatrix4(inv.clone().multiply(m.matrixWorld));
    let colors = new Float32Array(b.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      m.material.color.toArray(colors, i);
    b.setAttribute("color", new T.BufferAttribute(colors, 3));
    b.deleteAttribute("uv");
    a.push(b);
  });
  let remove: T.Mesh[] = [];
  g.traverse((m) => {
    if (m instanceof T.Mesh && !m.material.map) remove.push(m);
  });
  remove.forEach((m) => m.removeFromParent());
  let m = new T.Mesh(mergeGeometries(a), paint);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  a.forEach((b) => b.dispose());
}
const paint = new T.MeshStandardMaterial({ vertexColors: true });
const path = [
  [201, -211],
  [197, -203.3],
  [180.6, -176.2],
  [164.9, -155.7],
  [134.8, -116],
  [114.2, -89],
  [97.4, -69.5],
  [85.1, 10.1],
  [76.4, 78.5],
  [75.7, 95.7],
];
export function road(z: number) {
  let i = path.findIndex((p) => p[1] > z);
  i = i < 0 ? path.length - 1 : Math.max(i, 1);
  let [x, a] = path[i - 1],
    [u, b] = path[i];
  return x + ((u - x) * (z - a)) / (b - a);
}
export const angle = (z: number) => Math.atan((road(z + 4) - road(z - 4)) / 8);
const city = group(scene);
box(city, 0x998f76, 115, -0.32, -60, 340, 0.4, 340);
let tex = document.createElement("canvas");
tex.width = tex.height = 512;
let ctx = tex.getContext("2d")!;
for (let i = 0; i < 262144; i++) {
  let k = 53 + Math.random() * 30;
  ctx.fillStyle = "rgb(" + k + "," + (k + 3) + "," + (k + 7) + ")";
  ctx.fillRect(i % 512, i >> 9, 1, 1);
}
let map = new T.CanvasTexture(tex);
map.colorSpace = T.SRGBColorSpace;
map.wrapS = map.wrapT = T.RepeatWrapping;
map.repeat.set(3, 1);
let asphalt = new T.MeshStandardMaterial({ map });
for (let z = -190; z < 76; z += 2) {
  let g = group(city, road(z), 0, z);
  g.rotation.y = angle(z);
  box(g, asphalt, 0, -0.055, 0, 14, 0.1, 2.85);
  box(g, 0xe1b551, 0, 0.01, 0, 0.11, 0.02, 2.8);
  for (let s of [-1, 1]) {
    box(g, 0xc6bba8, 8.62 * s, 0.03, 0, 3.25, 0.25, 2.82);
    for (let j of [-0.5, 0.5])
      box(g, j > 0 ? white : dark, 7 * s, 0.06, j, 0.18, 0.22, 1.03);
    if (z % 6 === 0) box(g, white, 3.5 * s, 0.014, 0, 0.11, 0.02, 2);
    box(g, white, 6.55 * s, 0.014, 0, 0.09, 0.02, 2.8);
    if (z % 14 === 0 && Math.abs(z + 70) > 7) {
      let t = group(g, s * 9, 0, 0);
      box(t, 0x614634, 0, 3, 0, 0.52, 6, 0.5);
      for (let j = -1; j <= 1; j++) {
        box(t, 0x594533, j, 5, 0, 0.28, 4, 0.3).rotation.z = -j * 0.58;
        for (let k = 0; k < 5; k++)
          box(
            t,
            pick([0x476931, 0x73933d, 0x365733, 0x8b9d46]),
            j * 2 + Math.random(),
            6 + Math.random() * 3,
            Math.random() * 6 - 3,
            5,
            4,
            5,
            leaf,
          );
      }
    }
    if (z % 24 === 0) {
      box(g, steel, s * 7.5, 4, 0, 0.12, 8, 0.12);
      box(g, steel, s * 6.5, 8, 0, 2, 0.1, 0.1);
      box(g, dark, s * 5.5, 7.94, 0, 0.8, 0.18, 0.35);
    }
  }
}
for (let x = -6; x <= 6; x++)
  box(city, white, road(-39) + x, 0.02, -39, 0.55, 0.02, 3);
for (let a of blocks) {
  if (
    a.some(([x, z]) => Math.abs(x - road(z)) < 20 || Math.abs(z + 60) > 145) ||
    a.length < 4
  )
    continue;
  let shape = new T.Shape(a.map(([x, z]) => new T.Vector2(x, -z)));
  box(
    city,
    pick([0xcbb89c, 0xeddcc0, 0xadb9b7]),
    0,
    0,
    0,
    1,
    1,
    1,
    new T.ExtrudeGeometry(shape, {
      depth: 6 + Math.random() * 12,
      bevelEnabled: false,
    }),
  ).rotation.x = -Math.PI / 2;
}
for (let z = -152; z < 58; z += 10) {
  for (let s of [-1, 1]) {
    let g = group(city, road(z) + s * (s < 0 ? 24 : 16), 0, z);
    g.rotation.y = angle(z) + (s > 0 ? Math.PI : 0);
    let floors = s < 0 ? 5 : pick([2, 3, 4]);
    box(
      g,
      pick([0xd09570, 0xf6deaf, 0xb9cfcb, 0xe4c5a3]),
      -5,
      floors * 1.6,
      0,
      10,
      floors * 3.2,
      10,
    );
    for (let f = 0; f < floors; f++) {
      box(g, white, 0, 3.2 * f + 3, 0, 1, 0.22, 10);
      for (let i = -4; i <= 4; i += 2) {
        box(g, 0x304757, 0.05, 1.65 + 3.2 * f, i, 0.12, 1.9, 1.6);
        box(g, steel, 0.12, 1.65 + 3.2 * f, i, 0.1, 1.9, 0.07);
      }
    }
    if (s > 0) {
      box(g, 0x913d2f, 1, 2.9, 0, 2, 0.18, 9);
      label(
        g,
        pick([
          "ದರ್ಶಿನಿ   •   DARSHINI",
          "XEROX   &   PRINT",
          "ನಂದಿನಿ   NANDINI",
          "SAGAR  COFFEE",
        ]),
        2.1,
        3.4,
        0,
        9,
        1,
      );
    }
  }
}
for (let z = -155; z < 60; z += 3) {
  if (Math.abs(z + 71) < 7) continue;
  let g = group(city, road(z) - 13, 0, z);
  g.rotation.y = angle(z);
  box(g, 0xbc7452, 0, 1, 0, 0.5, 2, 4.1);
  box(g, white, 0, 2, 0, 0.65, 0.15, 4.1);
  box(g, 0xf1d8ac, 0, 1, 0, 0.76, 2.4, 0.6);
}
let gate = group(city, 79.7, 0, -74.7);
gate.rotation.y = -0.36;
for (let s of [-1, 1]) {
  box(gate, 0x943f30, 0, 2.8, s * 6.7, 2, 5.6, 1.4);
  box(gate, white, 0, 5.68, s * 6.7, 2.4, 0.3, 1.9);
  for (let i = 0; i < 13; i++)
    box(gate, dark, -i * 0.27, 1.3, s * 5.9, 0.1, 2.6, 0.12);
  for (let y of [0.4, 2.2]) box(gate, dark, -1.7, y, s * 5.9, 3.6, 0.12, 0.12);
}
box(gate, 0x303437, 0, 5.1, 0, 1.8, 1.9, 14);
label(gate, "B.M.S. COLLEGE OF ENGINEERING", 1, 4.8, 0, 13.7, 1.05, "#252e31");
label(gate, "ಬಿ. ಎಂ. ಎಸ್. ಇಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು", 1, 5.63, 0, 13.7, 0.65, "#252e31");
for (let z of [-51, -44]) {
  let x = road(z) + 6;
  for (let i of [-1, 1]) box(city, 0xf1ac29, x, 0.55, z + i, 0.08, 1.1, 0.09);
  box(city, 0xffb31e, x, 0.76, z, 0.12, 0.6, 2.2);
  label(
    city,
    "TRAFFIC POLICE",
    x + 0.07,
    0.8,
    z,
    2,
    0.36,
    "#ab3027",
    "#ffffff",
  );
}
// Checkpoint beacons, overhead utilities and a bilingual street sign.
for (let z = -132; z < 38; z += 21) {
  let x = road(z) + 10.2;
  box(city, 0x95897a, x, 4.8, z, 0.21, 9.6, 0.21);
  box(city, dark, x, 9, z, 1.4, 0.1, 0.12);
  for (let side of [-0.56, 0, 0.56]) {
    let points = [];
    for (let j = 0; j <= 6; j++) {
      let f = j / 6;
      points.push(
        new T.Vector3(
          x + side + f * (road(z + 21) - road(z)),
          9.1 - 2.6 * f * (1 - f),
          z + j * 3.5,
        ),
      );
    }
    box(
      city,
      dark,
      0,
      0,
      0,
      1,
      1,
      1,
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 8, 0.019, 4, false),
    );
  }
}
for (let z of [-49, -52, -59]) {
  let x = road(z) + 6.66;
  box(city, dark, x, 0.05, z, 0.42, 0.09, 0.42);
  box(
    city,
    0xe65324,
    x,
    0.35,
    z,
    1,
    1,
    1,
    new T.CylinderGeometry(0.044, 0.205, 0.61, 12),
  );
  box(
    city,
    white,
    x,
    0.39,
    z,
    1,
    1,
    1,
    new T.CylinderGeometry(0.096, 0.127, 0.115, 12),
  );
}
let sign = group(city, road(-64) - 7.6, 0, -64);
box(sign, steel, 0, 1.55, 0, 0.082, 3.1, 0.082);
box(sign, 0x164e38, 0, 3.1, 0, 0.1, 0.94, 3.5);
label(sign, "ಬುಲ್ ಟೆಂಪಲ್ ರಸ್ತೆ", 0.061, 3.34, 0, 3.48, 0.44, "#115444", "#ffffff");
label(
  sign,
  "BULL TEMPLE ROAD",
  0.061,
  2.89,
  0,
  3.48,
  0.44,
  "#115444",
  "#ffffff",
);
for (let s of [-1, 1]) {
  let post = group(gate, 0, 0, s * 7.7);
  box(post, 0x774236, 0, 1.2, 0, 1.3, 2.4, 1.3);
  box(post, white, 0, 2.46, 0, 1.55, 0.16, 1.55);
  oval(post, 0xffefe0, 0, 2.8, 0, 0.62, 0.62, 0.62);
  for (let j = 0; j < 6; j++)
    box(gate, 0x873828, 1.02, 2.3, s * (6.15 + j * 0.2), 0.12, 4.42, 0.08);
}
// Black stone lettering wall, based on Sujaybagi's historical entrance photo.
let stone = group(city, road(-63) - 11.6, 0, -63);
stone.rotation.y = -0.155;
box(stone, 0x995a42, 0, 0.36, 0, 0.65, 0.72, 7.1);
box(stone, 0x191917, 0, 2, 0, 0.54, 2.82, 7);
for (let [words, y, w] of [
  ["ಬಿ. ಎಂ. ಎಸ್.", 2.97, 2.5],
  ["ತಾಂತ್ರಿಕ ಮಹಾ ವಿದ್ಯಾಲಯ", 2.43, 4.6],
  ["B.M.S.", 1.79, 1.75],
  ["COLLEGE OF ENGINEERING", 1.21, 6.42],
] as const)
  label(stone, words, 0.28, y, 3.24 - w / 2, w, 0.54, "#191917", "#e5b057");
for (let i = 0; i < 14; i++)
  box(
    stone,
    pick([0x416329, 0x638837]),
    0.42,
    0.52,
    i * 0.49 - 3.2,
    0.75,
    0.68,
    0.75,
    leaf,
  );
// Combine road segments without losing the asphalt UVs.
city.updateMatrixWorld(true);
const panels: T.Mesh[] = [];
city.traverse((m) => {
  if (m instanceof T.Mesh && m.material === asphalt) panels.push(m);
});
let surface = new T.Mesh(
  mergeGeometries(
    panels.map((m) => m.geometry.clone().applyMatrix4(m.matrixWorld)),
  ),
  asphalt,
);
panels.forEach((m) => m.removeFromParent());
surface.receiveShadow = true;
scene.add(surface);
batch(city);
