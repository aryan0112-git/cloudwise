import { PARAMS, RATES } from "./config";

const need = (rps, cap) =>
  Math.max(PARAMS.minInstances, Math.ceil(rps / (cap * PARAMS.utilisation) - 1e-9));

// A new instance is billed now but serves only from the next hour.
export function simulate(curve, cap, maxStep = Infinity) {
  const needed = curve.map((r) => need(r, cap));
  let prev = needed[23];
  const day = () => needed.map((n, hour) => {
    const running = Math.min(n, prev + maxStep);
    const serving = Math.min(running, prev);
    prev = running;
    return { hour, needed: n, running, serving, breach: serving < n };
  });
  day(); // warm-up day, so hour 0 follows hour 23
  const hours = day();
  const peak = Math.max(...needed);
  const used = hours.reduce((s, h) => s + h.running, 0);
  return { hours, peak, used, waste: (1 - used / (peak * 24)) * 100,
    breaches: hours.filter((h) => h.breach).map((h) => h.hour) };
}

export function recommend(w) {
  let service, why;
  if (w.osControl) [service, why] = ["IaaS", "you need OS-level control"];
  else if (w.users <= 50 && !w.onCampus) [service, why] = ["SaaS", "50 or fewer users and data may leave campus"];
  else [service, why] = ["PaaS", "you need no OS control, so the provider can manage the platform"];
  const avg = w.curve.reduce((a, b) => a + b, 0) / 24;
  const spiky = Math.max(...w.curve) >= 2 * avg;
  let deployment, why2;
  if (w.onCampus) [deployment, why2] = spiky
    ? ["Hybrid", "data stays on campus and peaks are at least twice the average"]
    : ["Private", "data stays on campus and load is steady"];
  else if (w.shared) [deployment, why2] = ["Community", "several colleges share it"];
  else [deployment, why2] = ["Public", "there is no campus or sharing restriction"];
  return { service, deployment, reason: `${service} because ${why}. ${deployment} because ${why2}.` };
}

export function parse(b = {}) {
  const num = (v, name) => {
    if (v === "" || v == null || !(Number(v) >= 0)) throw new Error(`${name} must be a number, 0 or more`);
    return Number(v);
  };
  if (!Array.isArray(b.curve) || b.curve.length !== 24) throw new Error("Traffic curve needs exactly 24 values");
  return { users: num(b.users, "Users"), curve: b.curve.map((v) => num(v, "Each traffic value")),
    storageGB: num(b.storageGB, "Storage"), dataOutGB: num(b.dataOutGB, "Data out"),
    osControl: !!b.osControl, onCampus: !!b.onCampus, shared: !!b.shared };
}

export function estimate(body) {
  const w = parse(body);
  const storage = w.storageGB * RATES.storage, transfer = w.dataOutGB * RATES.transfer;
  const row = (option, compute, extra = true, note = "") => {
    const s = extra ? storage : 0, t = extra ? transfer : 0;
    return { option, note, compute: Math.round(compute), storage: s, transfer: t, total: Math.round(compute + s + t) };
  };
  const cheapest = (cost) => RATES.vm.map((v) => ({ v, sim: simulate(w.curve, v.cap) }))
    .map((x) => ({ ...x, cost: cost(x) })).sort((a, b) => a.cost - b.cost)[0];
  const od = cheapest(({ v, sim }) => sim.used * v.price * PARAMS.days);
  const res = cheapest(({ v, sim }) => sim.peak * v.price * (1 - RATES.reservedDiscount) * PARAMS.hoursPerMonth);
  const paas = simulate(w.curve, RATES.paas.cap, 1);
  const op = RATES.onPrem, servers = need(Math.max(...w.curve), op.cap);
  const costs = [
    row("On-demand IaaS", od.cost, true, `VM ${od.v.name}`),
    row("Reserved IaaS", res.cost, true, `${res.sim.peak} x VM ${res.v.name}`),
    row("PaaS", paas.used * RATES.paas.price * PARAMS.days),
    row("SaaS", w.users * RATES.saasPerUser, false),
    row("On-premise", servers * (op.capex / op.months + op.upkeep), false, `${servers} server(s)`),
  ];
  let mixed;
  for (const v of RATES.vm) {
    const sim = simulate(w.curve, v.cap);
    for (let base = 0; base <= sim.peak; base++) {
      const compute = base * v.price * (1 - RATES.reservedDiscount) * PARAMS.hoursPerMonth +
        sim.hours.reduce((s, h) => s + Math.max(0, h.running - base), 0) * v.price * PARAMS.days;
      if (!mixed || compute < mixed.compute) mixed = { vm: v.name, base, compute };
    }
  }
  mixed.total = Math.round(mixed.compute + storage + transfer);
  const cloud = Math.min(mixed.total, ...costs.slice(0, 4).map((c) => c.total));
  const margin = cloud - servers * op.upkeep;
  const breakEven = { cloud, capex: servers * op.capex, upkeep: servers * op.upkeep,
    month: margin > 0 ? Math.ceil((servers * op.capex) / margin) : null };
  return { recommendation: recommend(w), costs, mixed, breakEven,
    elasticity: { vm: od.v.name, ...od.sim,
      saved: (od.sim.peak * 24 - od.sim.used) * od.v.price * PARAMS.days } };
}
