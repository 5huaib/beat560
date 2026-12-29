import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import blocks from "./build.json";
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.06, 220),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
scene.background = new T.Color(0xb2d3e5);
scene.fog = new T.FogExp2(0xefe4ce, 0.009);
const sun = new T.DirectionalLight(0xffe3bc, 2.85);
sun.target.position.set(92, 0, -59);
sun.position.set(133, 40, -82);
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
scene.add(sun, sun.target, new T.HemisphereLight(0xe6f4ff, 0xd4b697, 1.27));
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
const paint = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.69,
});
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const pmrem = new T.PMREMGenerator(renderer),
  room = new RoomEnvironment();
scene.environment = pmrem.fromScene(room, 0.06).texture;
scene.environmentIntensity = 0.24;
pmrem.dispose();
room.dispose();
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
box(city, 0x998f76, 115, -0.32, -60, 640, 0.4, 620);
const texture = new T.TextureLoader();
function layer(key: string) {
  let tex = texture.load("/art/" + key + ".jpg");
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(4.8, 1);
  tex.anisotropy = 8;
  return tex;
}
let map = layer("diff");
map.colorSpace = T.SRGBColorSpace;
let asphalt = new T.MeshStandardMaterial({
  map,
  normalMap: layer("nor_gl"),
  roughnessMap: layer("rough"),
  normalScale: new T.Vector2(0.63, 0.63),
  color: 0x999999,
});
const masonry = layer("mixed_brick_wall"),
  stucco = layer("red_plaster_weathered");
masonry.colorSpace = stucco.colorSpace = T.SRGBColorSpace;
masonry.repeat.set(1.15, 0.84);
stucco.repeat.set(0.72, 1.45);
const brick = new T.MeshStandardMaterial({
  map: masonry,
  roughness: 0.94,
  color: 0xc8b6a8,
});
const plaster = new T.MeshStandardMaterial({ map: stucco, roughness: 0.89 });
const crowns: T.Matrix4[] = [];
for (let z = -256; z < 152; z += 2) {
  let g = group(city, road(z), 0, z);
  g.rotation.y = angle(z);
  box(g, asphalt, 0, -0.055, 0, 14, 0.1, 2.85);
  box(g, 0xe1b551, 0, 0.01, 0, 0.11, 0.02, 2.8);
  for (let s of [-1, 1]) {
    box(g, 0xc6bba8, 8.62 * s, 0.03, 0, 3.25, 0.25, 2.82);
    if (Math.abs(z + 53) < 68) {
      box(g, 0x817871, 8.62 * s, 0.16, 0, 3.22, 0.012, 0.026);
      box(g, 0x998e80, 8.62 * s, 0.16, 1, 3.22, 0.012, 0.022);
      for (let d of [7.86, 8.66, 9.46])
        box(g, 0x948979, d * s, 0.16, 0, 0.024, 0.012, 2.18);
    }
    for (let j of [-0.5, 0.5])
      box(g, j > 0 ? white : dark, 7 * s, 0.06, j, 0.18, 0.22, 1.03);
    if (z % 6 === 0) box(g, white, 3.5 * s, 0.014, 0, 0.11, 0.02, 2);
    box(g, white, 6.55 * s, 0.014, 0, 0.09, 0.02, 2.8);
    if (z % 14 === 0 && Math.abs(z + 70) > 7) {
      let t = group(g, s * 9, 0, 0);
      box(t, 0x614634, 0, 3, 0, 0.52, 6, 0.5);
      for (let j = -1; j <= 1; j++) {
        box(t, 0x594533, j, 5, 0, 0.28, 4, 0.3).rotation.z = -j * 0.58;
        t.updateWorldMatrix(true, false);
        for (let k = 0; k < 12; k++) {
          let at = new T.Vector3(
            j * 2.15 + Math.random() * 2 - 1,
            5.7 + Math.random() * 3.6,
            Math.random() * 6 - 3,
          ).applyMatrix4(t.matrixWorld);
          crowns.push(
            new T.Matrix4()
              .makeRotationY(Math.random() * 6)
              .scale(new T.Vector3(2.4, 1.71, 2.3))
              .setPosition(at),
          );
        }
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
  const floors = pick([2, 3, 4, 5]);
  for (let j = 1; j < a.length; j++) {
    const [x, z] = a[j - 1],
      [u, v] = a[j],
      len = Math.hypot(x - u, z - v);
    if (len < 3 || len > 90 || Math.hypot(x - 100, z + 53) > 110) continue;
    let wall = group(city, (x + u) / 2, 0, (z + v) / 2);
    wall.rotation.y = Math.atan2(x - u, z - v);
    for (let f = 0; f < floors; f++) {
      box(wall, 0xe6dfd0, 0, 3.2 * f + 3.12, 0, 0.54, 0.16, len);
      for (let k = 1.6; k < len - 0.8; k += 3.05) {
        let col = pick([0x2a3d45, 0x415561, 0x4b6069]);
        box(wall, col, 0, 3.2 * f + 1.71, k - len / 2, 0.156, 1.75, 1.54);
        box(wall, 0x98a39f, 0, 3.2 * f + 1.71, k - len / 2, 0.192, 1.77, 0.068);
        box(wall, white, 0, 3.2 * f + 2.65, k - len / 2, 0.64, 0.12, 1.94);
      }
    }
  }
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
      depth: floors * 3.2,
      bevelEnabled: false,
    }),
  ).rotation.x = -Math.PI / 2;
}
for (let z = -242; z < 142; z += 10) {
  for (let s of [-1, 1]) {
    if (s < 0 && Math.abs(z + 70) < 46) continue;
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
    for (let i of [-4.8, 0, 4.8])
      box(g, 0xf1e4d3, 0.18, floors * 1.6, i, 0.38, floors * 3.2, 0.25);
    for (let f = 1; f < floors; f++) {
      for (let y of [0.15, 0.69, 0.98])
        box(g, dark, 0.85, f * 3.2 + y, 0, 0.052, 0.042, 9.6);
      for (let i = -4; i <= 4; i++)
        box(g, dark, 0.85, f * 3.2 + 0.49, i, 0.041, 0.98, 0.043);
      if (Math.random() < 0.6) {
        box(g, 0xd0cec3, 0.44, f * 3.2 + 0.53, 3.1, 0.48, 0.69, 1.08);
        oval(g, steel, 0.699, f * 3.2 + 0.54, 3.1, 0.063, 0.55, 0.56);
      }
    }
    if (s > 0) {
      const trim = pick([0x90392e, 0x30535b, 0x285443, 0x95432d]);
      box(g, trim, 1, 2.9, 0, 2, 0.18, 9);
      if (Math.abs(z + 55) < 83) {
        box(g, 0x253237, 0.21, 1.3, 0, 0.36, 2.56, 1.84);
        box(g, 0x563e31, 0.429, 1.32, 0, 0.084, 2.52, 1.64);
        box(g, 0x455c64, 0.486, 1.69, 0, 0.041, 1.41, 1.4);
        box(g, 0xd6ac60, 0.54, 1.18, 0.6, 0.09, 0.34, 0.035);
        for (let k of [-1, 1]) {
          box(g, 0xb3a599, 0.86, 0.212, k * 0.43, 1.42, 0.135, 0.86);
          box(g, steel, 0.33, 1.45, 2.89 * k, 0.38, 2.12, 3.08);
          for (let i = 0; i < 18; i++)
            box(
              g,
              0x414f50,
              0.525,
              0.476 + i * 0.113,
              2.89 * k,
              0.043,
              0.026,
              3.12,
            );
          for (let i = 0; i < 4; i++)
            box(g, white, 0.571, 0.46 + i * 0.5, 2.89 * k, 0.08, 0.084, 3.2);
        }
        for (let f = 1; f < floors; f++) {
          box(g, 0xc9bdaa, 0.54, f * 3.2 - 0.073, 0, 1.18, 0.2, 9.62);
          for (let i = -4; i <= 4; i += 2) {
            box(g, 0x83563f, 0.64, f * 3.2 + 0.22, i, 0.32, 0.37, 0.39);
            oval(g, 0x476536, 0.64, f * 3.2 + 0.51, i, 0.47, 0.52, 0.49);
          }
        }
        for (let k = 0; k < 22; k++)
          box(
            g,
            k % 2 ? trim : white,
            2,
            2.764,
            k * 0.4 - 4.2,
            0.12,
            0.24,
            0.403,
          );
      }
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
for (let z = -245; z < 144; z += 3) {
  if (Math.abs(z + 71) < 7) continue;
  let g = group(city, road(z) - 13, 0, z);
  g.rotation.y = angle(z);
  box(g, Math.abs(z + 62) < 65 ? brick : 0xbc7452, 0, 1, 0, 0.5, 2, 4.1);
  if (Math.abs(z + 62) < 60) {
    for (let n = -6; n <= 6; n++)
      box(g, 0x30332f, 0, 2.39, n * 0.254, 0.032, 0.69, 0.032);
    for (let y of [2.22, 2.62]) box(g, 0x35352b, 0, y, 0, 0.047, 0.054, 3.3);
  }
  box(g, white, 0, 2, 0, 0.65, 0.15, 4.1);
  box(g, 0xf1d8ac, 0, 1, 0, 0.76, 2.4, 0.6);
}
// Irregular broadleaf silhouettes shared across the avenue.
let crown = new T.IcosahedronGeometry(0.72, 1),
  pos = crown.attributes.position;
for (let i = 0; i < pos.count; i++) {
  let x = pos.getX(i),
    y = pos.getY(i),
    z = pos.getZ(i),
    n = 1 + 0.18 * Math.sin(84 * x + 21 * z + 61 * y);
  pos.setXYZ(i, x * n, y * n, z * n);
}
crown.computeVertexNormals();
let canopy = new T.InstancedMesh(
  crown,
  new T.MeshStandardMaterial({ roughness: 1 }),
  crowns.length,
);
crowns.forEach((m, i) => {
  canopy.setMatrixAt(i, m);
  canopy.setColorAt(
    i,
    new T.Color(pick([0x334c22, 0x526d2e, 0x6c8334, 0x3c602b, 0x718548])),
  );
});
canopy.castShadow = canopy.receiveShadow = true;
scene.add(canopy);
// Clustered leaf cards cast broken shadows instead of a single solid canopy.
const foliage = document.createElement("canvas");
foliage.width = foliage.height = 256;
const brush = foliage.getContext("2d")!;
for (let j = 0; j < 48; j++) {
  let a = Math.random() * 6.283,
    r = Math.sqrt(Math.random()) * 95,
    x = 128 + Math.cos(a) * r,
    y = 128 + Math.sin(a) * r;
  for (let k = 0; k < 42; k++) {
    let l = Math.random() * 6.283,
      d = Math.random() * 28;
    brush.fillStyle =
      "hsl(" +
      (76 + Math.random() * 24) +
      ", " +
      (32 + Math.random() * 24) +
      "%, " +
      (20 + Math.random() * 28) +
      "%)";
    brush.beginPath();
    brush.ellipse(
      x + Math.cos(l) * d,
      y + Math.sin(l) * d,
      3 + Math.random() * 4,
      1.5 + Math.random() * 2.5,
      l,
      0,
      Math.PI * 2,
    );
    brush.fill();
  }
}
const leafmap = new T.CanvasTexture(foliage);
leafmap.colorSpace = T.SRGBColorSpace;
const leaves = new T.InstancedMesh(
  new T.PlaneGeometry(2.65, 2.6),
  new T.MeshLambertMaterial({
    map: leafmap,
    alphaTest: 0.39,
    side: T.DoubleSide,
  }),
  crowns.length * 3,
);
crowns.forEach((m, i) => {
  for (let j = 0; j < 3; j++)
    leaves.setMatrixAt(
      i * 3 + j,
      m
        .clone()
        .multiply(new T.Matrix4().makeRotationY(1.047 * j))
        .multiply(new T.Matrix4().makeRotationX(0.4 + Math.random() * 0.57)),
    );
});
leaves.castShadow = leaves.receiveShadow = true;
scene.add(leaves);
export function preset(q: number) {
  leaves.visible = q > 0;
  leaves.castShadow = q >= 2;
  canopy.scale.setScalar(1);
  const size = [512, 1024, 2048, 3072][q];
  sun.shadow.mapSize.set(size, size);
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  camera.far = [95, 140, 200, 245][q];
}
for (let i = 0; i < 12; i++) {
  let x = 55 + Math.random() * 17,
    z = -73 - i * 2;
  box(city, 0x63482d, x, 3, z, 0.45, 6, 0.48);
  for (let j = 0; j < 12; j++)
    box(
      city,
      pick([0x445e2e, 0x668332, 0x374e2b]),
      x + Math.random() * 5 - 2.5,
      5 + Math.random() * 5,
      z + Math.random() * 5 - 2.5,
      4,
      4,
      4,
      leaf,
    );
}

// Campus lawn and tower, with recessed bays and continuous fins.
box(city, 0x617342, 44, 0.015, -75, 68, 0.15, 78);
let tower = group(city, 43, 0, -86);
tower.rotation.y = -0.26;
box(tower, 0xe0dfd7, -8, 11, 0, 16, 22, 23);
for (let bay = -4; bay <= 4; bay++) {
  for (let f = 0; f < 6; f++) {
    box(tower, 0x31444c, 0.05, 1.75 + 3.4 * f, bay * 2.5, 0.16, 2.31, 2.32);
    box(tower, steel, 0.18, 1.75 + 3.4 * f, bay * 2.5, 0.07, 2.31, 0.054);
    box(tower, 0x56666a, -3, 1.7 + 3.4 * f, 11.54, 1.86, 1.81, 0.1);
  }
  box(tower, white, 0.52, 10.3, bay * 2.5 - 1.2, 1.36, 20.6, 0.31);
}
for (let f = 1; f <= 6; f++)
  for (let j = 1; j < 5; j++)
    box(tower, 0x40505c, -3 - j * 2.56, f * 3.32, 11.6, 1.36, 0.54, 0.12);
let wing = group(city, 63, 0, -41);
wing.rotation.y = -0.156;
box(wing, 0x746860, -6, 7.5, 0, 12, 15, 35);
for (let j = -5; j <= 5; j++) {
  for (let f = 0; f < 4; f++) {
    box(wing, 0x202f3d, 0.07, 2.1 + f * 3.55, j * 3.05, 0.18, 2.61, 2.19);
    box(wing, 0xe8dfd2, 0.28, 3.69 + f * 3.55, j * 3.05, 0.54, 0.91, 2.5);
  }
  box(wing, 0x897a70, 0.42, 7.5, j * 3.05 + 1.48, 0.89, 15, 0.84);
}
for (let i = 0; i < 5; i++) {
  box(wing, brick, 0.79, 7.5, 6 + i * 2, 1.19, 15, 2);
  for (let k = 0; k < 56; k++)
    box(wing, 0x584e46, 1.397, 0.17 + k * 0.262, 6 + i * 2, 0.019, 0.018, 2);
}
let gate = group(city, 79.7, 0, -74.7);
gate.rotation.y = -0.36;
box(gate, 0x998f83, -9, 0.079, 0, 48, 0.09, 10);
for (let s of [-1, 1]) {
  for (let i = 0; i < 12; i++) {
    let t = group(gate, -2.2 * i, 0, s * 5.24);
    box(t, 0xe6ddcd, 0, 0.18, 0, 2.2, 0.27, 0.35);
    oval(t, 0x48642a, 0, 0.54, s * 0.55, 2.7, 1.19, 1.16);
  }
}
// Slatted gates, a pedestrian entrance and stepped masonry plinths.
for (let side of [-1, 1]) {
  for (let y of [0.22, 0.39, 3.94, 4.07])
    box(gate, 0xe7d9be, 0, y, side * 6.7, 2.14, 0.102, 1.59);
  for (let j = 0; j < 6; j++)
    box(
      gate,
      0xf6d68b,
      -0.044 - j * 0.57,
      2.662,
      side * 5.9,
      0.066,
      0.145,
      0.066,
    );
  box(gate, 0x161e20, -1.64, 1.32, side * 5.9, 4.12, 0.068, 0.076).rotation.z =
    0.538 * side;
}
box(gate, white, 0, 6.1, 0, 2.36, 0.219, 14.85);
box(gate, 0x303337, 0, 6.27, 0, 2.51, 0.115, 15.04);
let booth = group(gate, 2, 0, -8.4);
box(booth, 0xe8d9bd, 0, 1.39, 0, 3.46, 2.78, 3.4);
box(booth, 0x293d47, 0, 1.96, 0, 3.51, 1.29, 3.46);
for (let s of [-1, 1])
  for (let k of [-1, 0, 1])
    box(booth, white, s * 1.77, 1.96, 1.63 * k, 0.11, 1.32, 0.1);
box(booth, 0x263a40, 1.798, 1.27, -0.927, 0.108, 2.5, 1.02);
box(booth, 0x91aeb1, 1.862, 1.774, -0.927, 0.051, 0.974, 0.797);
box(booth, steel, 1.93, 1.108, -0.585, 0.071, 0.3, 0.059);
box(booth, 0xad4936, 0, 2.96, 0, 4.3, 0.32, 4.3);
label(booth, "SECURITY", 1.77, 1, 0, 2.48, 0.53);
for (let i = 0; i < 10; i++)
  box(
    gate,
    i % 2 ? white : 0xce4235,
    -1.7,
    1.06,
    -4 + i * 0.45,
    0.098,
    0.108,
    0.45,
  );

for (let s of [-1, 1]) {
  box(gate, plaster, 0, 2.8, s * 6.7, 2, 5.6, 1.4);
  box(gate, white, 0, 5.68, s * 6.7, 2.4, 0.3, 1.9);
  for (let i = 0; i < 13; i++)
    box(gate, dark, -i * 0.27, 1.3, s * 5.9, 0.1, 2.6, 0.12);
  for (let y of [0.4, 2.2]) box(gate, dark, -1.7, y, s * 5.9, 3.6, 0.12, 0.12);
}
box(gate, 0x303437, 0, 5.1, 0, 1.8, 1.9, 14);
label(gate, "B.M.S. COLLEGE OF ENGINEERING", 1, 4.8, 0, 13.7, 1.05, "#252e31");
label(gate, "ಬಿ. ಎಂ. ಎಸ್. ಇಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು", 1, 5.63, 0, 13.7, 0.65, "#252e31");
for (let z of [-47, -44]) {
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
let sign = group(city, road(-84) - 7.6, 0, -84);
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
const sky = new T.Mesh(
  new T.SphereGeometry(1, 36, 22),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 direction;void main(){vec3 d=normalize(direction);float h=max(d.y,0.);float light=pow(max(dot(d,normalize(vec3(41.,40.,-23.))),0.),36.);vec3 c=mix(vec3(.91,.844,.712),vec3(.19,.46,.79),smoothstep(-.04,.63,h));gl_FragColor=vec4(c+vec3(1.,.8,.51)*light*.73,1.);
#include <colorspace_fragment>
}`,
  }),
);
sky.renderOrder = -5;
sky.frustumCulled = false;
sky.onBeforeRender = () => {
  sky.position.copy(camera.position);
  sky.scale.setScalar(camera.far * 0.92);
  sky.updateMatrixWorld();
};
scene.add(sky);
batch(city);
