import * as T from "three";
import {
  box,
  oval,
  scene,
  group,
  steel,
  dark,
  white,
  road,
  angle,
  pick,
  batch,
  label,
} from "./world";
import { record } from "./cases";
const colors = [
  0xb22d29,
  0x187593,
  0xe59323,
  0x2e426a,
  white,
  0x3e8a78,
  0x924d76,
];
import { person } from "./people";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const curved = new RoundedBoxGeometry(1, 1, 1, 3, 0.16);
// Cross sections of the bonnet, cabin and boot in metres.
function shell(sections: number[][]) {
  const positions: number[] = [],
    indices: number[] = [];
  sections.forEach(([z, w, y, top, roof], j) => {
    let row = [
      [-w, y],
      [-w, top - 0.09],
      [-roof, top],
      [0, top + 0.025],
      [roof, top],
      [w, top - 0.09],
      [w, y],
      [0, y],
    ];
    row.forEach(([x, h], i) => {
      positions.push(x, h, z);
      if (j) {
        let a = (j - 1) * 8 + i,
          b = (j - 1) * 8 + ((i + 1) % 8);
        indices.push(a, a + 8, b, b, a + 8, b + 8);
      }
    });
  });
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const bonnet = shell([
  [-1.98, 0.73, 0.36, 0.8, 0.63],
  [-1.79, 0.869, 0.29, 1.02, 0.75],
  [-1.36, 0.902, 0.269, 1.04, 0.813],
  [0.94, 0.9, 0.269, 0.953, 0.82],
  [1.72, 0.85, 0.31, 0.869, 0.72],
  [1.981, 0.72, 0.36, 0.728, 0.665],
]);
const cabin = shell([
  [-1.58, 0.732, 0.918, 1.049, 0.664],
  [-0.901, 0.792, 0.96, 1.434, 0.664],
  [-0.68, 0.792, 0.94, 1.491, 0.641],
  [0.314, 0.797, 0.913, 1.474, 0.634],
  [1.18, 0.795, 0.889, 1.002, 0.704],
]);
const contact = document.createElement("canvas");
contact.width = contact.height = 128;
const ctx = contact.getContext("2d")!,
  shade = ctx.createRadialGradient(64, 64, 12, 64, 64, 64);
shade.addColorStop(0, "#000a");
shade.addColorStop(0.59, "#0006");
shade.addColorStop(1, "#0000");
ctx.fillStyle = shade;
ctx.fillRect(0, 0, 128, 128);
const shadowMat = new T.MeshBasicMaterial({
  transparent: true,
  map: new T.CanvasTexture(contact),
  depthWrite: false,
});
const shadowGeo = new T.PlaneGeometry(1, 1);
const carGlass = new T.MeshStandardMaterial({
  color: 0x172c3b,
  roughness: 0.145,
  metalness: 0.45,
  envMapIntensity: 2.7,
});
const lacquer = new Map<number, T.MeshStandardMaterial>();
function gloss(color: number) {
  if (!lacquer.has(color))
    lacquer.set(
      color,
      new T.MeshStandardMaterial({
        color,
        metalness: 0.34,
        roughness: 0.224,
        envMapIntensity: 2,
      }),
    );
  return lacquer.get(color)!;
}
function vehicle(bike: boolean, auto: boolean, r: ReturnType<typeof record>) {
  let g = group(scene),
    body = group(g),
    c = pick(colors),
    wheels: T.Group[] = [];
  const shadow = new T.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.034;
  shadow.scale.set(bike ? 1.36 : 2.7, bike ? 2.85 : 5.35, 1);
  g.add(shadow);
  let scooter = r.model.includes("scooter");
  for (let s of [-1, 1])
    for (let side of bike ? [0] : [-1, 1]) {
      let w = group(
        g,
        side * (auto ? 0.55 : 0.815),
        0.315,
        s * (bike ? 0.69 : auto ? 0.88 : 1.24),
      );
      wheels.push(w);
      let tire = box(
        w,
        0x191d24,
        0,
        0,
        0,
        1,
        1,
        1,
        new T.TorusGeometry(0.233, 0.079, 7, 18),
      );
      tire.rotation.y = Math.PI / 2;
      box(
        w,
        steel,
        0,
        0,
        0,
        0.32,
        0.16,
        0.32,
        new T.CylinderGeometry(0.5, 0.5, 1, 12),
      ).rotation.z = Math.PI / 2;
      for (let i = 0; i < 3; i++)
        box(w, dark, 0, 0, 0, 0.17, 0.42, 0.035).rotation.x = (i * Math.PI) / 3;
      for (let i = 0; i < 9; i++)
        box(w, 0x9aa5ac, 0, 0, 0, 0.123, 0.433, 0.016).rotation.x =
          (i * Math.PI) / 9;
      batch(w);
    }
  if (bike) {
    oval(body, c, 0, 0.6, -0.28, 0.53, 0.44, 1.2);
    box(body, dark, 0, 0.79, -0.19, 0.39, 0.14, 1.17, curved);
    for (let side of [-1, 1]) {
      box(body, steel, side * 0.177, 0.242, 0.212, 0.256, 0.026, 0.067);
      box(body, dark, side * 0.198, 0.234, -0.316, 0.22, 0.046, 0.082);
      oval(body, 0x303a44, side * 0.153, 0.548, -0.348, 0.087, 0.165, 0.456);
      for (let i = 0; i < 6; i++)
        box(
          body,
          steel,
          side * 0.173,
          0.388 + i * 0.037,
          0.139,
          0.051,
          0.012,
          0.253,
        );
      box(
        body,
        steel,
        side * 0.147,
        0.457,
        -0.469,
        0.042,
        0.422,
        0.047,
      ).rotation.x = 0.48;
      oval(body, 0xa9ccda, 0.376 * side, 1.29, 0.553, 0.134, 0.07, 0.02);
    }
    box(body, 0x17212a, 0, 1.106, 0.446, 0.209, 0.084, 0.16, curved);
    oval(body, steel, 0.239, 0.379, -0.481, 0.133, 0.126, 0.598);
    oval(body, 0x171a1e, 0.239, 0.389, -0.77, 0.104, 0.094, 0.028);
    if (scooter) {
      box(body, c, 0, 0.73, 0.55, 0.47, 0.69, 0.15, curved).rotation.x = -0.19;
      box(body, dark, 0, 0.32, 0.31, 0.49, 0.08, 0.64);
    } else {
      oval(body, c, 0, 0.85, 0.29, 0.49, 0.42, 0.63);
      box(body, steel, 0, 0.48, 0.14, 0.38, 0.36, 0.39);
    }
    for (let s of [-1, 1]) {
      box(body, steel, 0.115 * s, 0.65, 0.59, 0.05, 0.78, 0.05).rotation.x =
        -0.24;
      box(body, dark, 0.31 * s, 1.17, 0.52, 0.027, 0.24, 0.03).rotation.z =
        -s * 0.45;
      oval(body, dark, 0.376 * s, 1.29, 0.52, 0.155, 0.091, 0.08);
    }
    box(body, steel, 0, 1.07, 0.49, 0.76, 0.046, 0.05);
    oval(g, gloss(c), 0, 1.01, 0.59, 0.46, 0.36, 0.27);
    if (!scooter) {
      oval(body, steel, 0, 1.035, 0.667, 0.335, 0.259, 0.174);
      for (let side of [-1, 1]) {
        box(
          body,
          0x283037,
          side * 0.16,
          0.585,
          0.087,
          0.082,
          0.065,
          0.561,
        ).rotation.x = 0.57;
        box(
          body,
          c,
          side * 0.137,
          0.743,
          0.217,
          0.097,
          0.199,
          0.457,
          curved,
        ).rotation.x = 0.23;
        box(
          body,
          0x9da6ab,
          side * 0.144,
          0.563,
          0.58,
          0.05,
          0.352,
          0.057,
        ).rotation.x = -0.24;
      }
    } else {
      oval(g, gloss(c), 0, 0.683, 0.602, 0.482, 0.662, 0.189);
      for (let j = 0; j < 5; j++)
        box(
          body,
          dark,
          0,
          0.656 + j * 0.023,
          0.701,
          0.148 - j * 0.012,
          0.009,
          0.021,
        );
    }
    oval(body, 0xfff0cb, 0, 1.04, 0.722, 0.303, 0.196, 0.112);
    oval(body, white, 0, 1.051, 0.769, 0.165, 0.119, 0.036);
    oval(body, c, 0, 0.61, 0.72, 0.22, 0.13, 0.62);
    box(body, steel, 0.24, 0.37, -0.42, 0.105, 0.13, 0.74).rotation.x = 0.1;
    for (let s of [-1, 1]) {
      oval(body, 0xff9723, s * 0.222, 0.93, 0.64, 0.094, 0.062, 0.075);
      box(body, dark, s * 0.277, 1.068, 0.49, 0.21, 0.064, 0.064);
    }
    box(body, 0xfa3723, 0, 0.7, -0.86, 0.31, 0.09, 0.07);
    if (!r.has(3))
      label(body, r.plate, 0, 0.856, 0.754, 0.37, 0.096, "#fff", "#111", 0);
    for (let j = 0; j <= r.passengers; j++)
      person(
        group(body, 0, 0.85, 0.035 - j * 0.394),
        true,
        j === 0 ? !r.has(0) : j > 1 || !r.has(1),
        j === 0 && r.has(9),
        j > 0,
      );
  } else {
    let w = auto ? 1.36 : 1.79,
      l = auto ? 2.55 : 3.95;
    if (!auto) {
      const shape = pick([1, 0.91, 1.025]);
      box(g, gloss(c), 0, 0, 0, 1, 1, 1, bonnet);
      for (let side of [-1, 1]) {
        for (let j of [-1.21, -0.16, 1.01])
          box(body, 0x202a33, side * 0.902, 0.649, j, 0.013, 0.554, 0.012);
        for (let j of [-0.77, 0.369])
          box(body, 0xb5c0c2, side * 0.9, 0.842, j, 0.024, 0.027, 0.173);
        for (let i = 0; i < 2; i++)
          box(
            body,
            steel,
            side * 0.887,
            0.398 + i * 0.041,
            0,
            0.029,
            0.019,
            2.06,
          );
        box(
          body,
          0x263138,
          side * 0.75,
          1.209,
          0.785,
          0.052,
          0.674,
          0.046,
        ).rotation.x = -1.047;
      }
      box(body, c, 0, 0.86, -1.886, 1.54, 0.128, 0.218, curved);
      box(body, dark, 0, 0.665, 1.964, 1.279, 0.123, 0.055, curved);
      box(body, white, 0, 0.441, 1.999, 0.489, 0.109, 0.033);
      box(body, c, 0, 0.898, -1.588, 1.61, 0.208, 0.532, curved);
      box(body, 0x24313a, 0, 1.08, -1.392, 1.387, 0.088, 0.504).rotation.x =
        0.57;
      box(g, carGlass, 0, 0.91 * (1 - shape), 0, 1, shape, 1, cabin);
      box(
        body,
        c,
        0,
        0.91 + 0.576 * shape,
        -0.209,
        1.363,
        0.072,
        1.143,
        curved,
      );
      for (let side of [-1, 1]) {
        box(body, c, side * 0.785, 1.195, -0.2, 0.06, 0.488, 0.085);
        box(body, c, side * 0.77, 1.171, 0.79, 0.078, 0.735, 0.077).rotation.x =
          -1.067;
        box(
          body,
          c,
          side * 0.753,
          1.24,
          -1.139,
          0.125,
          0.71,
          0.142,
        ).rotation.x = 0.958;
        box(body, c, 0, 0.546, side * 1.959, 1.49, 0.408, 0.075, curved);
      }
    } else {
      box(body, auto ? 0x148557 : c, 0, 0.64, 0, w, 0.74, l, curved);
      box(
        body,
        0x263f50,
        0,
        1.26,
        auto ? 0.08 : -0.18,
        w - 0.14,
        auto ? 0.82 : 0.59,
        l - 1.19,
        curved,
      );
      box(
        body,
        auto ? 0xffae1d : c,
        0,
        auto ? 1.74 : 1.59,
        auto ? 0.08 : -0.18,
        w - 0.06,
        0.16,
        l - 1.1,
        curved,
      );
    }
    for (let s of [-1, 1]) {
      if (auto)
        for (let i of [-1, 0, 1])
          box(
            body,
            auto ? 0xffb21e : c,
            s * (w / 2 - 0.07),
            1.28,
            (auto ? 0.08 : -0.18) + (i * (l - 1.24)) / 2,
            0.08,
            0.77,
            0.09,
          );
      box(
        body,
        0xfff1c7,
        s * w * 0.31,
        auto ? 0.78 : 0.692,
        l / 2,
        0.32,
        0.16,
        0.05,
      );
      box(body, 0xc61c1d, s * w * 0.31, 0.78, -l / 2, 0.31, 0.19, 0.05);
      box(body, dark, s * w * 0.52, 1.14, 0.75, 0.2, 0.12, 0.22);
    }
    for (let s of [-1, 1]) {
      box(body, steel, 0, 0.38, (s * l) / 2, w * 0.94, 0.09, 0.09);
      for (let i of [-1, 1]) {
        box(body, steel, s * w * 0.502, 0.84, i * 0.61, 0.035, 0.049, 0.22);
        oval(
          body,
          dark,
          s * w * 0.422,
          0.36,
          i * (auto ? 0.88 : 1.24),
          0.25,
          0.72,
          0.76,
        );
      }
      box(body, steel, s * w * 0.5, 0.49, 0, 0.035, 0.06, l * 0.68);
    }
    if (auto) {
      box(body, 0xf2ad21, 0, 1.02, 0, w + 0.02, 0.19, l + 0.01);
      label(body, "AUTO", 0, 1.87, 0.39, 0.52, 0.17, "#fdc227", "#111", 0);
    } else {
      for (let i = 0; i < 4; i++)
        box(
          body,
          steel,
          0,
          0.503 + i * 0.053,
          l / 2 + 0.031,
          0.58,
          0.012,
          0.022,
        );
    }
    box(body, dark, 0, 0.58, l / 2, 0.63, 0.25, 0.05);
    box(body, white, 0, 0.52, -l / 2, 0.46, 0.13, 0.05);
  }
  batch(body);
  return { g, wheels };
}
export type Rider = ReturnType<typeof spawn>;
function spawn(lane: number, z: number, level: number) {
  let bike = Math.abs(lane) === 5,
    r = record(level, lane === -5 && Math.random() < 0.12),
    v = vehicle(bike, Math.random() < 0.4, r);
  return {
    ...v,
    bike,
    r,
    lane,
    z,
    speed: 6,
    target: 6 + Math.random() * 4,
    focus: false,
    offset: r.has(10) ? 6.22 : lane,
    mode: "drive",
    time: 0,
    start: z,
    from: lane,
    destination: lane > 0 ? -55 : -51,
  };
}
export const traffic: Rider[] = [];
for (let lane of [-5, -1.7, 1.7, 5])
  for (let i = 0; i < (Math.abs(lane) === 5 ? 18 : 11); i++)
    traffic.push(
      spawn(
        lane,
        -183 +
          i * (Math.abs(lane) === 5 ? 13.6 : 22) +
          (lane === 5 ? 1 : Math.random() * 7),
        0,
      ),
    );
for (let i = 0; i < 4; i++) {
  let v = vehicle(true, false, record(0));
  v.g.position.set(road(-86 - i * 2) - 7.6, 0.13, -86 - i * 2);
  v.g.rotation.y = 1.3;
}
const students = Array.from({ length: 5 }, (_, i) => {
  let g = group(scene);
  return { g, legs: person(g, false, false), i };
});
for (let z of [-102, -29, 6, 16]) {
  let v = vehicle(false, false, record(0));
  v.g.position.set(road(z) + 10.25, 0.14, z);
  v.g.rotation.y = angle(z);
}
let density = 0;
let walkers = Array.from({ length: 28 }, (_, i) => {
  let g = group(scene);
  return {
    g,
    legs: person(g, false, false),
    s: i % 3 ? -1 : 1,
    z: -112 + i * 3.3,
    v: pick([-1.1, 1.36]),
  };
});
export function update(dt: number, t: number, level: number) {
  if (
    level &&
    density < 4 &&
    !traffic.some((v) => v.lane === 5 && Math.abs(v.z + 155) < 10)
  ) {
    traffic.push(spawn(5, -155, level));
    density++;
  }
  for (let { g, legs, i } of students) {
    let f = (t * 0.068 + i * 0.2) % 1,
      k = i % 2 ? f : 1 - f;
    g.position.set(76 + k * 14, 1.04, -75 + k * 4 + i * 0.62);
    g.rotation.y = i % 2 ? 1.29 : 1.29 + Math.PI;
    legs.forEach(
      (l, j) => (l.rotation.x = Math.sin(t * 6 + i) * 0.55 * (j ? 1 : -1)),
    );
  }
  for (let p of walkers) {
    p.z += p.v * dt;
    if (p.z > -16) p.z = -114;
    if (p.z < -114) p.z = -16;
    p.g.position.set(
      road(p.z) + p.s * (Math.abs(p.z + 70) < 10 && p.s < 0 ? 11 : 8.5),
      1.04,
      p.z,
    );
    p.g.position.y += 0.026 * Math.abs(Math.sin(t * 6 + p.z));
    p.g.rotation.z = 0.023 * Math.cos(t * 6 + p.z);
    p.g.rotation.y = angle(p.z) + (p.v < 0 ? Math.PI : 0);
    p.legs.forEach(
      (l, i) => (l.rotation.x = Math.sin(t * 6 + p.z) * 0.39 * (i ? 1 : -1)),
    );
  }
  for (let v of traffic) {
    let s = Math.sign(v.lane),
      prev = v.z;
    if (v.mode === "stop") {
      v.time = Math.min(
        1,
        v.time + dt / Math.max(1, Math.abs(v.destination - v.start) / 4.5),
      );
      let f = v.time;
      v.z = v.start + (v.destination - v.start) * f * (2 - f);
      v.offset =
        v.from +
        ((v.r.has(10) ? 6.22 : s * 6.16) - v.from) * f * f * (3 - 2 * f);
      if (f === 1) v.mode = "inspect";
    } else if (v.mode === "drive") {
      if (
        Math.abs(v.offset) > 5.9 &&
        !v.r.has(10) &&
        v.speed < 0.1 &&
        traffic.some(
          (a) =>
            a !== v &&
            a.lane === v.lane &&
            (v.z - a.z) * s > 0 &&
            (v.z - a.z) * s < 10,
        )
      )
        continue;
      let gap = Math.min(
        100,
        ...traffic
          .filter(
            (a) =>
              a !== v &&
              a.lane === v.lane &&
              (a.z - v.z) * s > 0 &&
              Math.abs(a.offset - v.offset) < 0.95,
          )
          .map((a) => (a.z - v.z) * s),
      );
      v.speed +=
        (Math.min(v.focus ? 1.2 : v.target, Math.max(0, gap - 5)) - v.speed) *
        Math.min(1, dt * 3);
      v.z += s * v.speed * dt;
      v.offset += ((v.r.has(10) ? 6.22 : v.lane) - v.offset) * dt * 1.6;
      if (v.z > 64 || v.z < -185) {
        scene.remove(v.g);
        v.g.traverse((m) => {
          if (
            m instanceof T.Mesh &&
            m.material !== shadowMat &&
            m.material !== carGlass &&
            m.material !== lacquer.get(m.material.color?.getHex())
          ) {
            if (m.material.map) {
              m.material.map.dispose();
              m.material.dispose();
            } else m.geometry.dispose();
          }
        });
        Object.assign(v, spawn(v.lane, s > 0 ? -184 : 63, level));
      }
    } else if (v.mode === "tow") {
      v.g.scale.multiplyScalar(Math.exp(-dt * 4));
      if (v.g.scale.x < 0.01) {
        v.z = 65;
        v.mode = "drive";
      }
    }
    v.g.visible = Math.abs(v.z + 53) < 135;
    v.g.position.set(road(v.z) + v.offset, 0, v.z);
    v.g.rotation.y =
      (v.mode === "stop" ? Math.sin(v.time * Math.PI) * 0.17 : 0) +
      angle(v.z) +
      (s < 0 ? Math.PI : 0);
    v.wheels.forEach((w) => (w.rotation.x += ((v.z - prev) * s) / 0.31));
  }
}
