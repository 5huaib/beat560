let ctx: AudioContext, master: GainNode, engine: OscillatorNode;
export let volume = Number(localStorage.beatVolume ?? 0.32);
export function setVolume(n: number) {
  volume = n;
  localStorage.beatVolume = n;
  if (master) master.gain.value = n;
}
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
export function street(distance: number) {
  if (engine) engine.frequency.value = 52 + 60 / (1 + distance * 0.24);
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
