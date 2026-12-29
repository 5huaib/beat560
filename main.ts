import * as T from "three";
import { preset, scene, camera, renderer, road } from "./world";
import { update, traffic, type Rider } from "./traffic";
import { rules, docs } from "./cases";
import { audio, street, tone, volume, setVolume } from "./sound";
const ui = document.querySelector("main")!,
  canvas = renderer.domElement;
let page = "home",
  paused = false,
  left = 300,
  score = 0,
  trust = 80,
  integrity = 100,
  count = 0,
  correct = 0,
  missed = 0,
  released = 0,
  errors = 0,
  tickets = 0,
  safety = 0,
  efficiency = 0,
  clean = 0,
  feedback = "",
  yaw = 0.19,
  pitch = -0.08,
  zoom = false,
  selected: Rider | undefined,
  elapsed = 0,
  started = 0;
let seen = new Set<number>(),
  flags = new Set<number>(),
  tab = -1,
  paid = false,
  checked = false,
  ethics = "",
  receipt = "",
  quality = Number(localStorage.quality ?? 2),
  sensitivity = Number(localStorage.sensitivity ?? 0.0026),
  invoice = "",
  settled = false,
  holds = 0;
const ledger: string[] = [];
let crossing = 0;
const levels = ["Low", "Medium", "High", "Ultra"];
function lock() {
  if (!document.pointerLockElement && canvas.requestPointerLock)
    canvas.requestPointerLock()?.catch(() => {});
}
function unlock() {
  if (document.pointerLockElement) document.exitPointerLock();
}

const btn = (id: string, s: string, cls = "", disabled = false) =>
  '<button data-id="' +
  id +
  '" class="' +
  cls +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  s +
  "</button>";
const modal = (html: string) =>
  '<div class="shade center"><article>' + html + "</article></div>";
const settings = () =>
  '<p>Sound <input type="range" min="0" max="1" step=".01" value="' +
  volume +
  '"> ' +
  btn("mute", volume ? "Mute" : "Unmute") +
  "</p>" +
  btn("quality", "Graphics · " + levels[quality]) +
  '<p>Look sensitivity <input id="sense" type="range" min=".0006" max=".006" step=".0001" value="' +
  sensitivity +
  '"></p>';
const clock = () =>
  Math.floor(Math.ceil(left) / 60) +
  ":" +
  String(Math.ceil(left) % 60).padStart(2, "0");
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["observe", "inspect", "review"].includes(page)) {
    paused = true;
    draw();
  }
  last = performance.now();
});
const manual =
  "<details><summary>Simulation rules · fictional credits</summary>Check all seven records. Mark every visible and documented issue. Release clean riders, warn for PUC alone, otherwise issue a challan. Missing RC requires verification and referral. Confirmed RC mismatch requires a supervisor hold via Impound. Old notices never justify a hold. Report bribes.</details>";
function draw() {
  let r = selected?.r;
  if (paused || page !== "observe" || selected) unlock();
  canvas.classList.toggle("aim", page === "observe" && !selected && !paused);
  if (!paused && page === "inspect" && r && invoice) {
    const amount = [...flags].reduce((v, i) => v + rules[i][1], 0),
      due = r.pending * 120;
    ui.innerHTML = modal(
      invoice === "hold"
        ? "<small>Supervisor authorization · simulation</small><h2>Seize vehicle?</h2><p>Verified registration mismatch. The vehicle will leave service and be recorded as held.</p>" +
            btn("confirmHold", "Confirm seizure", "gold")
        : "<small>SIM-C" +
            (tickets + 1) +
            " · Fictional credits</small><h2>Review fine</h2>" +
            [...flags]
              .map(
                (i) => "<p>" + rules[i][0] + " <b>" + rules[i][1] + "</b></p>",
              )
              .join("") +
            "<hr>New challan " +
            amount +
            " · Earlier balance " +
            due +
            "<strong>Total due " +
            (amount + due) +
            '</strong><p>Unpaid · no real money</p><div class="row">' +
            btn("settle", "Simulate payment & release", "gold") +
            btn("outstanding", "Record unpaid & release") +
            "</div>",
    );
    ui.querySelector("article")!.insertAdjacentHTML(
      "beforeend",
      " " + btn("back", "Back"),
    );
    return;
  }
  if (paused) {
    ui.innerHTML = modal(
      "<h2>Shift paused</h2>" +
        settings() +
        "<hr>" +
        manual +
        "<hr>" +
        btn("resume", "Resume", "gold") +
        " " +
        btn("restart", "Restart shift"),
    );
    return;
  }
  if (page === "home") {
    ui.innerHTML = `<div class="shade"><section class="hero"><small>ಬೆಂಗಳೂರು &nbsp; / &nbsp; BASAVANAGUDI &nbsp; • &nbsp; 560019</small><h1>BEAT <em>560</em></h1><h2>Bengaluru Traffic Police Simulator</h2><p>Serve. Observe. Enforce.</p>${btn("guide", "Start shift  →", "gold")} ${btn("settings", "Settings")}</section><div class="foot">FICTIONAL SIMULATION &nbsp; / &nbsp; Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a> · <a href="/map-data.json" download>ODbL data</a></div></div>`;
    return;
  }
  if (page === "settings") {
    ui.innerHTML = modal(
      "<h2>Settings</h2>" + settings() + "<hr>" + btn("home", "Back"),
    );
    return;
  }
  if (page === "guide") {
    ui.innerHTML = modal(
      `<small>Bull Temple Road / 05 min</small><h2>Checkpoint briefing</h2><p>L locks mouse · Drag to look. Scroll to focus. Click an approaching two-wheeler from either direction or press <b>Space</b> to target the nearest eligible rider. Signal STOP before they pass.</p><p>Check helmets, passengers, direction, phone use and the front plate. Esc releases the cursor. Press L to lock again. Request each record, compare the plate to the RC and mark your findings. Check history separately.</p><p>Accuracy earns points. Repeated clean stops cost trust. Esc pauses.</p>${manual}<hr>${btn("start", "Go on duty", "gold")} ${btn("home", "Back")}`,
    );
    return;
  }
  if (page === "end") {
    let best = Math.max(score, Number(localStorage.beatBest || 0));
    localStorage.beatBest = best;
    ui.innerHTML = modal(
      `<small>Shift complete • Basavanagudi</small><h2>${score >= 400 && integrity >= 90 ? "Outstanding" : score >= 180 ? "Steady service" : "In training"}</h2><strong>${score} pts · Best ${best}</strong><hr>Inspections ${count} · Correct releases ${released}<br>Vigilance ${correct} found / ${missed} missed<br>Incorrect decisions ${errors} · Challans ${tickets} · Seizures ${holds}<br>Accuracy ${count ? Math.round((100 * (count - errors)) / count) : 0}% · Safety ${safety} safe outcomes<br>Integrity ${integrity} · Public trust ${trust}<br>Efficient checks ${efficiency}<details><summary>Shift records · ${ledger.length}</summary>${ledger.join("<hr>") || "No transactions"}</details><hr>${btn("restart", "New shift", "gold")} ${btn("home", "Menu")}`,
    );
    return;
  }
  if (page === "inspect" && r) {
    const card =
      tab < 0
        ? "Select a record to request it."
        : r.cards[tab] + (tab === 6 ? " · " + r.history : "");
    ui.innerHTML = `<article class="terminal"><small>BEAT 560 / FIELD UNIT &nbsp; <span id="time">${clock()}</span></small><h2>Roadside check · ${seen.size}/7</h2><div class="card">“${tab < 0 ? r.intro : tab === 3 && r.has(5) ? "I left the RC at home." : tab === 4 && r.has(6) ? "I missed the renewal date." : tab === 6 && r.pending ? "Can I clear those now?" : "Here you go, officer."}”</div>
${r.bribe && !ethics ? '“Could I pay you directly to forget this?”<div class="row">' + btn("report", "Reject & report", "gold") + btn("accept", "Accept") + "</div>" : ethics}
<div class="row">${docs.map((d, i) => btn("d" + i, (seen.has(i) ? "✓ " : "") + d, tab === i ? "on" : "")).join("")}</div>
<div class="card"><small>${docs[tab] || "Records"} · SIM ONLY</small><br>${paid && tab === 6 ? "Balance cleared" : card}${tab === 6 && r.pending && !paid ? "<br>" + btn("pay", "Simulate payment", "gold") : ""}</div>${receipt}
<small>Mark findings · ${[...flags].reduce((a, i) => a + rules[i][1], 0)} credits</small><div class="row">${rules.map(([n], i) => btn("f" + i, n, flags.has(i) ? "on" : "", i >= 4 && i < 9 && !seen.has([1, 3, 4, 5, 3][i - 4]))).join("")}</div>
${seen.has(3) && seen.has(2) ? (checked ? "<b>" + (r.has(8) ? "Supervisor confirms mismatch · hold authorized" : r.has(5) ? "RC unavailable · refer to supervisor" : "No hold authorized") + "</b>" : btn("verify", "Request verification")) : ""}
${manual}<div class="row">${["Release", "Warn", "Challan", "Refer", "Impound"].map((a) => btn(a, a === "Challan" ? "Fine & release" : a === "Impound" ? "Seize vehicle" : a === "Refer" ? "Refer to supervisor" : a, a === "Challan" ? "gold" : "", (a === "Impound" && !(checked && r.has(8))) || (a === "Challan" && (!seen.has(6) || ![...flags].some((i) => rules[i][1]))))).join("")}</div></article>`;
    return;
  }
  ui.innerHTML =
    `<header><b id="time">${clock()}</b> ${score} pts <span>Integrity <meter max="100" value="${integrity}"></meter> ${integrity}</span><span>Trust <meter max="100" value="${trust}"></meter> ${trust}</span>${btn("pause", "Ⅱ")}</header>` +
    (page === "review"
      ? modal(feedback + btn("observe", "Resume patrol", "gold"))
      : selected
        ? '<div id="mark"></div><aside>' +
          (selected.mode === "stop"
            ? "Pulling over…"
            : r!.model +
              " " +
              btn("stop", "Signal STOP", "gold") +
              btn("cancel", "Cancel")) +
          "</aside>"
        : "<aside>Click a rider &nbsp; / &nbsp; Space to target &nbsp; / &nbsp; L locks mouse · Drag to look " +
          btn("reset", "Centre") +
          "</aside>");
}
function finish(action: string) {
  let v = selected!,
    r = v.r;
  let hit = r.issues.filter((i) => flags.has(i)).length,
    wrong = flags.size - hit,
    lost = r.issues.length - hit,
    full = seen.size === 7,
    ok =
      action === r.answer &&
      !wrong &&
      !lost &&
      (!(r.has(5) || r.has(8)) || checked),
    fast = started - left < 40 && full && ok;
  count++;
  correct += hit;
  missed += lost;
  if (!ok) errors++;
  if (ok && r.issues.length) safety++;
  if (fast) efficiency++;
  if (ok && action === "Release") released++;
  clean = r.issues.length ? 0 : clean + 1;
  let delta =
    (ok ? 60 : -35) +
    hit * 10 -
    wrong * 12 -
    lost * 10 -
    (7 - seen.size) * 6 +
    (fast ? 10 : 0) +
    (ethics === "Reported"
      ? 15
      : ethics === "Accepted"
        ? -70
        : r.bribe
          ? -15
          : 0);
  score += delta;
  trust = T.MathUtils.clamp(
    trust + (ok && full ? 4 : -8) - (clean > 1 ? 12 : 0),
    0,
    100,
  );
  integrity = Math.max(
    0,
    integrity -
      (r.bribe && !ethics ? 10 : 0) -
      (!ok && (action === "Challan" || action === "Impound") ? 12 : 0),
  );
  if (action === "Impound") holds++;
  let fine = [...flags].reduce((a, i) => a + rules[i][1], 0);
  feedback = `<small>Case ${count} · ${ok ? "Correct decision" : "Review decision"}</small><h2>${delta > 0 ? "+" : ""}${delta} points</h2><p>${r.issues.map((i) => rules[i][0]).join(", ") || "No current violations"}. Expected <b>${r.answer}</b>. ${r.has(8) ? "The supervisor must confirm a different registration before a hold." : r.has(5) ? "A missing record needs supervisor review." : r.answer === "Release" ? "Previous notices alone do not justify a new penalty." : r.answer === "Warn" ? "PUC alone qualifies for a warning." : "Record all current offences on one ticket."}</p><p>${hit} found · ${lost} missed · ${wrong} unsupported. ${full ? "All checks complete." : 7 - seen.size + " checks skipped."} ${clean > 1 ? "Repeated clean stops reduce trust." : ""} ${r.bribe ? ethics || "Offer went unreported." : ""}</p>${action === "Challan" ? "<p>SIM-C" + ++tickets + " · " + fine + " credits issued · " + (settled ? "Paid · SIM-R" + count + " · " + (fine + 120 * r.pending) + " credits cleared" : "Outstanding · " + (fine + 120 * r.pending) + " credits") + " · Released</p>" : action === "Impound" ? "<b>Vehicle seized · SIM-H" + holds + "</b>" : ""}${manual}<hr>`;
  if (action === "Challan") {
    ledger.push(
      "SIM-C" +
        tickets +
        " · " +
        r.plate +
        " · " +
        [...flags].map((i) => rules[i][0]).join(", ") +
        " · New " +
        fine +
        " · Previous " +
        120 * r.pending +
        " · " +
        (settled ? "Paid" : "Outstanding") +
        " " +
        (fine + 120 * r.pending),
    );
    if (settled) {
      r.pending = 0;
      r.cards[6] = "Balance cleared";
      tone(880, 0.25, 1100);
    }
  }
  if (action === "Impound")
    ledger.push("SIM-H" + holds + " · " + r.plate + " · Supervisor hold");
  v.mode = action === "Impound" ? "tow" : "drive";
  v.speed = 0;
  selected = undefined;
  page = "review";
  draw();
  tone(ok ? 660 : 240, 0.42, ok ? 990 : 105);
}
function reset() {
  yaw = 0.19;
  pitch = -0.08;
  zoom = false;
}
function stop() {
  if (!selected || selected.mode !== "drive") return;
  selected.focus = false;
  selected.mode = "stop";
  selected.from = selected.offset;
  selected.start = selected.z;
  selected.time = 0;
  tone(1900, 0.5, 2600);
  draw();
}
ui.oninput = (e) => {
  let t = e.target as HTMLInputElement;
  if (t.id === "sense") {
    sensitivity = +t.value;
    localStorage.sensitivity = t.value;
  } else setVolume(+t.value);
};
ui.onclick = (e) => {
  let id = (e.target as HTMLElement).dataset.id;
  if (!id) return;
  audio();
  tone();
  if (id === "mute") setVolume(volume ? 0 : 0.32);
  else if (id === "quality") {
    quality = (quality + 1) % 4;
    localStorage.quality = quality;
    resize();
  } else if (id === "start" || id === "restart") {
    if (selected) {
      selected.focus = false;
      selected.mode = "drive";
    }
    selected = undefined;
    paused = false;
    left = 300;
    holds = 0;
    ledger.length = 0;
    invoice = "";
    score =
      count =
      correct =
      missed =
      released =
      errors =
      tickets =
      safety =
      efficiency =
      clean =
        0;
    trust = 80;
    integrity = 100;
    page = "observe";
    reset();
  } else if (id === "pause" || id === "resume") paused = !paused;
  else if (id === "reset") reset();
  else if (id === "cancel") {
    if (selected) selected.focus = false;
    selected = undefined;
  } else if (id === "stop") stop();
  else if (id === "verify") checked = true;
  else if (id === "pay") {
    paid = true;
    receipt =
      "<p><b>SIM-R" +
      (count + 1) +
      " · " +
      selected!.r.pending * 120 +
      " credits paid</b></p>";
    ledger.push(receipt);
    selected!.r.pending = 0;
    selected!.r.cards[6] = "Balance cleared";
    tone(880, 0.3, 1260);
  } else if (id === "report" || id === "accept") {
    ethics = id === "report" ? "Reported" : "Accepted";
    if (id === "accept") integrity = Math.max(0, integrity - 35);
  } else if (/^d\d/.test(id)) seen.add((tab = +id[1]));
  else if (/^f\d/.test(id)) {
    let i = Number(id.slice(1));
    if (flags.has(i)) flags.delete(i);
    else flags.add(i);
  } else if (id === "Challan") invoice = "fine";
  else if (id === "Impound" && checked && selected?.r.has(8)) invoice = "hold";
  else if (id === "back") invoice = "";
  else if (page === "inspect") {
    if (id === "confirmHold" && (!checked || !selected!.r.has(8))) return;
    settled = id === "settle";
    invoice = "";
    finish(
      id === "confirmHold"
        ? "Impound"
        : id === "outstanding" || settled
          ? "Challan"
          : id,
    );
    return;
  } else {
    page = id;
    reset();
  }
  draw();
  if (
    page === "observe" &&
    !paused &&
    !selected &&
    ["start", "resume", "observe", "restart"].includes(id) &&
    e.isTrusted
  )
    lock();
};
const eligible = (v: Rider) =>
  v.bike &&
  v.mode === "drive" &&
  (v.destination - v.z) * Math.sign(v.lane) > 1 &&
  (v.destination - v.z) * Math.sign(v.lane) < 48;
function select(v?: Rider) {
  if (v) {
    selected = v;
    v.focus = true;
    v.speed = Math.min(v.speed, 3);
    draw();
  }
}
onkeydown = (e) => {
  if (e.repeat) return;
  if (e.code === "KeyL" && page === "observe" && !paused && !selected) lock();
  if (e.code === "Escape" && ["observe", "inspect", "review"].includes(page)) {
    paused = !paused;
    draw();
  }
  if (page === "observe" && !paused && e.code === "Space") {
    e.preventDefault();
    selected
      ? stop()
      : select(
          traffic
            .filter((v) => eligible(v) && project(v).z < 1)
            .sort((a, b) => Math.abs(project(a).x) - Math.abs(project(b).x))[0],
        );
  }
};
const cue = document.createElement("div");
cue.id = "cue";
document.body.append(cue);
let drag = false,
  moved = 0;
canvas.onpointerdown = (e) => {
  drag = true;
  moved = 0;
  if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId);
};
canvas.onmousemove = (e) => {
  if (
    (drag || document.pointerLockElement === canvas) &&
    !paused &&
    !selected &&
    page === "observe"
  ) {
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    yaw -= e.movementX * sensitivity;
    pitch = T.MathUtils.clamp(pitch - e.movementY * sensitivity, -1.24, 1.24);
  }
};
canvas.onwheel = (e) => {
  if (page === "observe" && !paused) zoom = e.deltaY < 0;
};
function project(v: Rider) {
  let p = v.g.position.clone();
  p.y = 1;
  return p.project(camera);
}
canvas.onpointerup = (e) => {
  drag = false;
  if (page !== "observe" || paused || selected || moved > 6) return;
  const aim = document.pointerLockElement
    ? new T.Vector2()
    : new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      );
  const ray = new T.Raycaster();
  ray.setFromCamera(aim, camera);
  let near = Infinity,
    chosen: Rider | undefined;
  for (const v of traffic) {
    const local = ray.ray
      .clone()
      .applyMatrix4(v.g.matrixWorld.clone().invert());
    const hit = local.intersectBox(
      new T.Box3(
        new T.Vector3(v.bike ? -0.43 : -0.9, 0.04, v.bike ? -1.06 : -2),
        new T.Vector3(v.bike ? 0.43 : 0.9, 1.86, v.bike ? 1.05 : 2),
      ),
      new T.Vector3(),
    );
    if (!hit) continue;
    const distance = local.origin.distanceTo(hit);
    if (distance < near) {
      near = distance;
      chosen = v;
    }
  }
  if (chosen && eligible(chosen)) select(chosen);
};
function resize() {
  preset(quality);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    [0.72, 1, Math.min(devicePixelRatio, 1.5), Math.min(devicePixelRatio, 2)][
      quality
    ],
  );
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = quality > 0;
  renderer.shadowMap.type = quality > 1 ? T.PCFShadowMap : T.BasicShadowMap;
}
onresize = resize;
resize();
draw();
let last = performance.now();
function frame(now: number) {
  requestAnimationFrame(frame);
  let real = (now - last) / 1000,
    dt = Math.min(0.12, real);
  last = now;
  if (paused) {
    cue.hidden = true;
    return;
  }
  elapsed += dt;
  update(dt, elapsed, left < 230 ? 1 : 0);
  let live = ["observe", "inspect", "review"].includes(page);
  if (live) {
    left = Math.max(0, left - real);
    let time = document.querySelector("#time");
    if (time) time.textContent = clock();
    if (left === 0) {
      if (page === "inspect" && selected) {
        missed += selected.r.issues.length;
        score -= 15;
      }
      if (selected) {
        selected.focus = false;
        selected.mode = "drive";
      }
      selected = undefined;
      page = "end";
      draw();
    }
    if (selected?.mode === "drive" && !eligible(selected)) {
      selected.focus = false;
      selected = undefined;
      draw();
    }
    if (selected?.mode === "inspect" && page === "observe") {
      page = "inspect";
      seen.clear();
      flags.clear();
      tab = -1;
      checked = paid = false;
      invoice = "";
      receipt = ethics = "";
      started = left;
      tone(320, 0.3, 85);
      draw();
    }
    street(
      Math.min(
        ...traffic
          .filter((v) => v.bike && v.mode === "drive")
          .map((v) => Math.abs(v.z + 53)),
      ),
      Math.min(
        ...traffic.filter((v) => !v.bike).map((v) => Math.abs(v.z + 53)),
      ),
    );
    if (Math.random() < dt * 0.06) tone(415, 0.28, 390);
  }
  camera.position.set(road(-53) + 7.55, 1.79, -53);
  const across =
    selected &&
    selected.lane < 0 &&
    !selected.r.has(10) &&
    selected.mode !== "drive"
      ? selected.time
      : 0;
  crossing += T.MathUtils.clamp(across - crossing, -dt * 1.35, dt * 1.35);
  camera.position.x -= 15.1 * crossing * crossing * (3 - 2 * crossing);
  camera.position.y += Math.sin(crossing * Math.PI) * 2.3;
  let y = live ? yaw : 1.12 + 0.08 * Math.sin(elapsed * 0.2),
    p = live ? pitch : 0.015;
  if (selected) {
    let a = selected.g.position;
    y =
      Math.atan2(camera.position.x - a.x, -53 - a.z) +
      (page === "inspect" ? -0.24 : 0);
    p = Math.atan2(-0.74, Math.hypot(camera.position.x - a.x, -53 - a.z));
  }
  let target = new T.Quaternion().setFromEuler(new T.Euler(p, y, 0, "YXZ"));
  camera.quaternion.slerp(target, 1 - Math.exp(-dt * 10));
  camera.fov +=
    ((zoom && !selected ? 32 : selected ? 58 : 67) - camera.fov) * dt * 9;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  cue.hidden = page !== "observe" || !!selected;
  let mark = document.getElementById("mark");
  if (mark && selected) {
    let a = project(selected);
    mark.style.left = (1 + a.x) * 50 + "%";
    mark.style.top = (1 - a.y) * 50 + "%";
  }
}
frame(last);
