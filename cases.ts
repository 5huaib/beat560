import { pick } from "./world";
export const rules = [
  ["No helmet", 300],
  ["Unhelmeted passenger", 200],
  ["Triple riding", 400],
  ["Plate missing", 150],
  ["Licence expired", 500],
  ["RC missing", 0],
  ["Insurance expired", 350],
  ["PUC missing", 100],
  ["RC mismatch", 0],
  ["Phone in use", 250],
  ["Wrong side", 400],
] as const;
export const docs = [
  "Identity",
  "Licence",
  "Plate",
  "RC",
  "Insurance",
  "PUC",
  "History",
];
export function record(level: number, wrong = false) {
  let issues: number[] = [];
  if (wrong) issues.push(10);
  if (Math.random() < 0.56) {
    issues.push(pick([0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]));
    if (level && Math.random() < 0.55) issues.push(pick([0, 2, 4, 6, 7]));
  }
  issues = [...new Set(issues)];
  let has = (i: number) => issues.includes(i),
    id = "SIM" + Math.floor(Math.random() * 90000 + 10000),
    plate = "FX " + id.slice(3),
    name = pick([
      "Kiran Rao",
      "Anu K",
      "Dev Kumar",
      "Riya S",
      "Varun Das",
      "Manu N",
      "Diya Ravi",
      "Alex Paul",
    ]),
    model = pick(["Vega scooter", "Bolt motorcycle"]),
    pending = pick([0, 0, 0, 1, 2]),
    bribe = !!level && Math.random() < 0.24;
  let valid = (i: number) =>
    has(i) ? "Expired · 01 Jun 2026" : "Valid to 01 Jun 2028";
  return {
    issues,
    id,
    plate,
    name,
    model,
    pending,
    bribe,
    has,
    passengers: has(2) ? 2 : has(1) || Math.random() < 0.16 ? 1 : 0,
    history: pick([
      "No prior warnings",
      "Previous parking warning · closed",
      "Prior PUC check · resolved",
    ]),
    intro: pick([
      "Namaskara! (Hello!) Is everything okay?",
      "I have an exam soon. Can we be quick?",
      "I’m on my way to work, officer.",
      "My delivery can wait. What do you need?",
      "Can you explain the check? This is my first stop.",
      "My documents are on my phone. One moment.",
      "Sari, officer. (All right, officer.)",
    ]),
    cards: [
      name + " · Age " + (19 + Math.floor(Math.random() * 33)) + " · " + id,
      "DL-" + id + " · MCWG · " + valid(4),
      model + " · " + (has(3) ? "No plate" : plate),
      has(5)
        ? "Registration unavailable"
        : model + " · " + (has(8) ? "FX 00000" : plate) + " · Valid to 2031",
      valid(6),
      has(7) ? "No PUC certificate" : valid(7),
      pending
        ? pending + " unpaid parking notices · " + pending * 120 + " credits"
        : "No unpaid notices",
    ],
    fine: issues.reduce((a, i) => a + rules[i][1], 0),
    answer: has(8)
      ? "Impound"
      : has(5)
        ? "Refer"
        : !issues.length
          ? "Release"
          : issues.length === 1 && has(7)
            ? "Warn"
            : "Challan",
  };
}
