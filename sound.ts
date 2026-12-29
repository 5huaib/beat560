let ctx: AudioContext, master: GainNode, engine: OscillatorNode;
export let volume = Number(localStorage.beatVolume ?? 0.32);
export function setVolume(n: number) {
  volume = n;
  localStorage.beatVolume = n;
  if (master) master.gain.value = n;
}
let car: OscillatorNode, carGain: GainNode, bikeGain: GainNode;
export function audio() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.connect(ctx.destination);
  setVolume(volume);
  let gain = ctx.createGain();
  gain.gain.value = 0.06;
  gain.connect(master);
  engine = ctx.createOscillator();
  engine.type = "triangle";
  engine.frequency.value = 70;
  engine.connect(gain);
  engine.start();
  bikeGain = gain;
  carGain = ctx.createGain();
  carGain.gain.value = 0.023;
  carGain.connect(master);
  car = ctx.createOscillator();
  car.type = "sine";
  car.frequency.value = 53;
  car.connect(carGain);
  car.start();
  let noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
    a = noise.getChannelData(0);
  for (let i = 1; i < a.length; i++)
    a[i] = a[i - 1] * 0.96 + Math.random() - 0.5;
  let src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  src.connect(gain);
  src.start();
}
export function street(distance: number, carDistance: number) {
  if (!engine) return;
  let t = ctx.currentTime,
    near = 1 / (1 + distance * 0.21),
    c = 1 / (1 + carDistance * 0.18);
  engine.frequency.setTargetAtTime(
    69 + 72 * near + Math.sin(t * 8) * 3,
    t,
    0.09,
  );
  bikeGain.gain.setTargetAtTime(0.029 + 0.051 * near, t, 0.1);
  car.frequency.setTargetAtTime(39 + 22 * c, t, 0.18);
  carGain.gain.setTargetAtTime(0.01 + 0.082 * c, t, 0.15);
}
export function tone(f = 580, d = 0.08, to = f) {
  if (!ctx) return;
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime;
  o.connect(g);
  g.connect(master);
  o.frequency.value = f;
  o.frequency.linearRampToValueAtTime(to, t + d);
  g.gain.value = 0.18;
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.start();
  o.stop(t + d);
}
