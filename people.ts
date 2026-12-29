import * as T from "three";
import head from "./face.json";
import { pick, group, box, oval, batch, dark, white, steel } from "./world";
const face = new T.BufferGeometry();
face.setAttribute(
  "position",
  new T.Float32BufferAttribute(
    head[0].map((x) => x / 1000),
    3,
  ),
);
face.setIndex(head[1]);
face.computeVertexNormals();
type Point = [number, number, number];
function limb(
  g: T.Group,
  c: number,
  a: Point,
  b: Point,
  r: number,
  end: number,
) {
  let start = new T.Vector3(...a),
    dir = new T.Vector3(...b).sub(start),
    mid = start.addScaledVector(dir, 0.5);
  let m = box(
    g,
    c,
    mid.x,
    mid.y,
    mid.z,
    1,
    1,
    1,
    new T.CylinderGeometry(end, r, dir.length(), 10),
  );
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  oval(g, c, ...a, 2 * r, 2 * r, 2 * r);
}
const shirtMesh = new T.LatheGeometry(
  [
    [0, -0.023],
    [0.185, 0],
    [0.182, 0.05],
    [0.19, 0.08],
    [0.178, 0.12],
    [0.195, 0.32],
    [0.21, 0.409],
    [0.192, 0.46],
    [0.1, 0.505],
    [0, 0.51],
  ].map(([x, y]) => new T.Vector2(x, y)),
  18,
);
export function person(
  g: T.Group,
  seat: boolean,
  helmet: boolean,
  phone = false,
  passenger = false,
) {
  let skin = pick([0x985934, 0xbd8058, 0x905334, 0xc88663]),
    shirt = pick([
      0x326484, 0xf8f4eb, 0x1e364d, 0x4a6964, 0x854540, 0xb48249, 0x695575,
    ]),
    jeans = pick([0x223448, 0x2d3842, 0x27232b]),
    legs: T.Group[] = [];
  const upper = group(g);
  upper.rotation.x = seat && !passenger ? 0.135 : 0;
  box(upper, shirt, 0, 0, 0, 1, 1, 0.645, shirtMesh);
  oval(upper, jeans, 0, 0.005, 0, 0.36, 0.16, 0.25);
  limb(upper, skin, [0, 0.47, 0], [0, 0.645, 0], 0.067, 0.058);
  for (let i = 0; i < 4; i++)
    oval(upper, white, 0, 0.19 + i * 0.072, 0.124, 0.012, 0.012, 0.01);
  for (let s of [-1, 1]) {
    box(upper, shirt, s * 0.06, 0.463, 0.086, 0.075, 0.094, 0.045).rotation.z =
      -s * 0.55;
    let leg = group(g, s * (seat ? 0.157 : 0.096), 0, 0);
    legs.push(leg);
    let knee: Point = seat
      ? [s * 0.054, -0.174, passenger ? 0.15 : 0.317]
      : [0, -0.42, 0.012];
    let ankle: Point = seat
      ? [s * 0.055, -0.542, passenger ? -0.02 : 0.158]
      : [0, -0.795, -0.016];
    limb(leg, jeans, [0, 0, 0], knee, 0.099, 0.076);
    limb(leg, jeans, knee, ankle, 0.078, 0.055);
    oval(
      leg,
      0x201f20,
      ankle[0],
      ankle[1] - 0.028,
      ankle[2] + 0.054,
      0.132,
      0.119,
      0.263,
    );
    oval(
      leg,
      0x928d83,
      ankle[0],
      ankle[1] - 0.073,
      ankle[2] + 0.054,
      0.13,
      0.037,
      0.256,
    );
    let raised = phone && s === 1;
    let elbow: Point = raised
      ? [0.32, 0.258, 0.09]
      : [
          s * 0.246,
          seat && !passenger ? 0.245 : 0.176,
          seat && !passenger ? 0.189 : 0,
        ];
    let hand: Point = raised
      ? [0.202, 0.642, 0.05]
      : seat
        ? [s * 0.263, passenger ? 0.045 : 0.282, passenger ? 0.238 : 0.421]
        : [s * 0.237, -0.104, 0.066];
    limb(upper, shirt, [s * 0.182, 0.415, 0.005], elbow, 0.081, 0.058);
    limb(upper, skin, elbow, hand, 0.05, 0.035);
    oval(upper, skin, ...hand, 0.096, 0.108, 0.108);
    if (raised) {
      box(upper, dark, 0.174, 0.69, 0.041, 0.03, 0.19, 0.105);
      box(upper, 0x39cdff, 0.191, 0.696, 0.042, 0.01, 0.152, 0.086);
    }
  }
  let h = group(upper, 0, 0.652, 0.022);
  h.rotation.x = -upper.rotation.x * 0.7;
  if (helmet) {
    let c = pick([0x171d24, 0x912620, 0xe8e9df, 0x243951]);
    oval(h, c, 0, 0.016, -0.009, 0.347, 0.369, 0.356);
    oval(h, 0x162638, 0, 0.02, 0.083, 0.328, 0.201, 0.233);
    oval(h, 0x658298, 0, 0.071, 0.139, 0.236, 0.035, 0.084);
    oval(h, c, 0, -0.091, 0.089, 0.301, 0.097, 0.189);
    for (let s of [-1, 1])
      oval(h, steel, 0.163 * s, 0.003, 0.018, 0.017, 0.052, 0.052);
    for (let i = -2; i <= 2; i++)
      box(h, dark, 0.013 * i, -0.085, 0.181, 0.006, 0.028, 0.01);
  } else {
    box(h, skin, 0, 0, 0, 1, 1, 1, face);
    for (let s of [-1, 1]) {
      oval(h, 0xeee0d1, s * 0.032, 0.008, 0.08, 0.032, 0.013, 0.017);
      oval(h, 0x271c1a, s * 0.032, 0.008, 0.088, 0.011, 0.012, 0.006);
      oval(
        h,
        0x35251b,
        s * 0.036,
        0.03,
        0.081,
        0.049,
        0.008,
        0.009,
      ).rotation.z = s * -0.11;
    }
    oval(h, 0x753d32, 0, -0.052, 0.091, 0.043, 0.009, 0.009);
    let hair = pick([0x211a16, 0x32241d, 0x151417]);
    oval(h, hair, 0, 0.091, -0.015, 0.186, 0.119, 0.215);
    oval(h, hair, 0, 0.046, -0.072, 0.176, 0.173, 0.103);
    for (let i = -3; i <= 3; i++)
      oval(h, hair, i * 0.021, 0.108 - 0.004 * i, 0.041, 0.065, 0.06, 0.129);
    if (Math.random() < 0.3)
      oval(h, hair, 0, 0.034, -0.136, 0.097, 0.118, 0.108);
  }
  if (!seat || (!passenger && Math.random() < 0.26)) {
    let c = seat ? 0xaa3b1a : pick([0x293647, 0x473337, 0x224653]);
    box(upper, c, 0, 0.27, -0.199, 0.325, 0.416, 0.177);
    oval(upper, c, 0, 0.47, -0.198, 0.325, 0.115, 0.174);
    box(upper, dark, 0, 0.211, -0.292, 0.28, 0.19, 0.052);
    box(upper, steel, 0, 0.283, -0.32, 0.269, 0.012, 0.008);
    for (let s of [-1, 1])
      box(upper, c, s * 0.135, 0.34, 0.092, 0.042, 0.304, 0.048).rotation.x =
        0.15;
  }
  if (!seat) {
    legs.forEach((l) => {
      g.remove(l);
      batch(l);
    });
    batch(g);
    g.add(...legs);
  }
  return legs;
}
