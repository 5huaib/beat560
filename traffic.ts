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
function person(g: T.Group, seat: boolean, helmet: boolean, phone = false) {
  let skin = pick([0x934f30, 0xc78055, 0xad6744]),
    shirt = pick(colors),
    legs = [];
  oval(g, shirt, 0, 0.26, 0, 0.47, 0.65, 0.32);
  box(g, shirt, 0, 0.2, 0, 0.39, 0.43, 0.27);
  oval(g, skin, 0, 0.71, 0, 0.253, 0.34, 0.27);
  oval(g, skin, 0, 0.7, 0.138, 0.065, 0.072, 0.06);
  oval(g, 0x251b18, 0, 0.81, -0.015, 0.29, 0.18, 0.29);
  if (helmet) {
    oval(g, pick([dark, white, 0xcc3730]), 0, 0.75, -0.03, 0.39, 0.4, 0.39);
    oval(g, 0x304352, 0, 0.75, 0.106, 0.36, 0.22, 0.2);
    box(g, dark, 0, 0.61, 0.12, 0.3, 0.072, 0.14);
  } else
    for (let s of [-1, 1])
      oval(g, dark, s * 0.057, 0.743, 0.122, 0.024, 0.016, 0.018);
  for (let s of [-1, 1]) {
    if (!helmet) {
      oval(g, skin, s * 0.127, 0.71, 0, 0.047, 0.081, 0.046);
      box(g, 0x45271f, s * 0.051, 0.767, 0.121, 0.052, 0.009, 0.012);
      oval(g, 0x703f32, 0, 0.657, 0.119, 0.069, 0.012, 0.015);
    } else {
      box(
        g,
        0x819cad,
        s * 0.082,
        0.791,
        0.189,
        0.061,
        0.014,
        0.008,
      ).rotation.z = 0.18;
      oval(g, steel, s * 0.181, 0.726, -0.012, 0.025, 0.054, 0.054);
    }
    let leg = group(g, 0.115 * s, 0, 0);
    legs.push(leg);
    box(
      leg,
      dark,
      0,
      seat ? -0.07 : -0.2,
      seat ? 0.14 : 0,
      0.165,
      0.44,
      0.16,
    ).rotation.x = seat ? -1.24 : 0;
    box(
      leg,
      0x334252,
      0,
      seat ? -0.34 : -0.61,
      seat ? 0.24 : 0,
      0.14,
      0.44,
      0.145,
    ).rotation.x = seat ? 0.4 : 0;
    oval(
      leg,
      dark,
      0,
      seat ? -0.56 : -0.82,
      seat ? 0.25 : 0.05,
      0.18,
      0.13,
      0.29,
    );
    if (phone && s === 1) {
      oval(g, shirt, 0.278, 0.32, 0.025, 0.16, 0.34, 0.15).rotation.z = 0.45;
      oval(g, skin, 0.292, 0.458, 0.079, 0.102, 0.431, 0.107).rotation.z = 0.29;
      oval(g, skin, 0.25, 0.652, 0.085, 0.096, 0.139, 0.089);
      box(g, dark, 0.219, 0.717, 0.06, 0.045, 0.215, 0.117);
      box(g, 0x42bbff, 0.244, 0.728, 0.06, 0.009, 0.166, 0.093);
      continue;
    }
    oval(
      g,
      skin,
      s * 0.24,
      seat ? 0.213 : -0.12,
      seat ? 0.497 : 0,
      0.11,
      0.117,
      0.119,
    );
    oval(
      g,
      shirt,
      0.235 * s,
      0.32,
      seat ? 0.12 : 0,
      0.15,
      0.38,
      0.155,
    ).rotation.x = seat ? -0.92 : 0;
    oval(
      g,
      skin,
      0.24 * s,
      seat ? 0.21 : 0.04,
      seat ? 0.38 : 0,
      0.104,
      0.34,
      0.115,
    ).rotation.x = seat ? -1.49 : 0;
  }
  if (!seat) {
    box(g, dark, 0, 0.29, -0.195, 0.36, 0.49, 0.2);
    box(g, 0x926049, 0, 0.25, -0.31, 0.26, 0.19, 0.05);
  }
  if (!seat) {
    for (let leg of legs) {
      g.remove(leg);
      batch(leg);
    }
    batch(g);
    g.add(...legs);
  }
  return legs;
}
function vehicle(bike: boolean, auto: boolean, r: ReturnType<typeof record>) {
  let g = group(scene),
    body = group(g),
    c = pick(colors),
    wheels: T.Group[] = [];
  let scooter = r.model.includes("scooter");
  for (let s of [-1, 1])
    for (let side of bike ? [0] : [-1, 1]) {
      let w = group(
        g,
        side * (auto ? 0.55 : 0.76),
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
      batch(w);
    }
  if (bike) {
    oval(body, c, 0, 0.6, -0.28, 0.53, 0.44, 1.2);
    box(body, dark, 0, 0.79, -0.19, 0.46, 0.14, 1.17);
    if (scooter) {
      box(body, c, 0, 0.73, 0.55, 0.47, 0.69, 0.15).rotation.x = -0.19;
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
    oval(body, c, 0, 1.01, 0.59, 0.46, 0.36, 0.27);
    oval(body, 0xffefb7, 0, 1.04, 0.68, 0.32, 0.22, 0.13);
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
      );
  } else {
    let w = auto ? 1.36 : 1.79,
      l = auto ? 2.55 : 3.95;
    box(body, auto ? 0x148557 : c, 0, 0.64, 0, w, 0.74, l);
    box(
      body,
      0x263f50,
      0,
      1.26,
      auto ? 0.08 : -0.18,
      w - 0.14,
      auto ? 0.82 : 0.59,
      l - 1.19,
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
    );
    for (let s of [-1, 1]) {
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
      box(body, 0xfff1c7, s * w * 0.31, 0.78, l / 2, 0.32, 0.16, 0.05);
      box(body, 0xc61c1d, s * w * 0.31, 0.78, -l / 2, 0.31, 0.19, 0.05);
      box(body, dark, s * w * 0.52, 1.14, 0.75, 0.2, 0.12, 0.22);
    }
    for (let s of [-1, 1]) {
      box(body, steel, 0, 0.38, (s * l) / 2, w * 0.94, 0.09, 0.09);
      for (let i of [-1, 1]) {
        box(body, steel, s * w * 0.502, 0.92, i * 0.61, 0.035, 0.049, 0.22);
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
      box(body, c, 0, 1.28, 1.22, w - 0.13, 0.09, 0.25).rotation.x = 0.99;
      for (let s of [-1, 1])
        box(body, c, s * 0.822, 1.27, 1.26, 0.07, 0.75, 0.09).rotation.x =
          -0.47;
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
    r = record(level),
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
    offset: lane,
    mode: "drive",
    time: 0,
    start: z,
    from: lane,
  };
}
export const traffic: Rider[] = [];
for (let lane of [-5, -1.7, 1.7, 5])
  for (let i = 0; i < 10; i++)
    traffic.push(
      spawn(lane, -183 + i * 24 + (lane === 5 ? 1 : Math.random() * 7), 0),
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
    p.g.rotation.y = angle(p.z) + (p.v < 0 ? Math.PI : 0);
    p.legs.forEach(
      (l, i) => (l.rotation.x = Math.sin(t * 6 + p.z) * 0.52 * (i ? 1 : -1)),
    );
  }
  for (let v of traffic) {
    let s = Math.sign(v.lane),
      prev = v.z;
    if (v.mode === "stop") {
      v.time = Math.min(1, v.time + dt / Math.max(1, (-55 - v.start) / 5));
      let f = v.time;
      v.z = v.start + (-55 - v.start) * f * (2 - f);
      v.offset = 5 + 1.16 * f * f * (3 - 2 * f);
      if (f === 1) v.mode = "inspect";
    } else if (v.mode === "drive") {
      if (
        v.offset > 5.9 &&
        v.speed < 0.1 &&
        traffic.some(
          (a) => a !== v && a.lane === 5 && a.z < v.z && v.z - a.z < 12,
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
      v.offset += (v.lane - v.offset) * dt * 1.6;
      if (v.z > 64 || v.z < -185) {
        scene.remove(v.g);
        v.g.traverse((m) => {
          if (m instanceof T.Mesh) {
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
    v.g.position.set(road(v.z) + v.offset, 0, v.z);
    v.g.rotation.y = angle(v.z) + (s < 0 ? Math.PI : 0);
    v.wheels.forEach((w) => (w.rotation.x += ((v.z - prev) * s) / 0.31));
  }
}
