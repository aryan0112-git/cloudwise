const rs = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export default function Result({ data }) {
  const { recommendation: r, costs, elasticity: e, mixed: m, breakEven: b } = data;
  const end = Math.min(120, Math.max(36, (b.month || 0) + 6));
  const top = Math.max(b.cloud * end, b.capex + b.upkeep * end);
  const line = (start, step) => `0,${100 - (start / top) * 100} 100,${100 - ((start + step * end) / top) * 100}`;
  return (<section>
    <h2>{r.service} on a {r.deployment.toLowerCase()} cloud</h2><p>{r.reason}</p>
    <div className="scroll"><table><thead><tr><th>Option (per month)</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total</th></tr></thead>
      <tbody>{costs.map((c) => <tr key={c.option}><td>{c.option} <small>{c.note}</small></td><td>{rs(c.compute)}</td><td>{rs(c.storage)}</td><td>{rs(c.transfer)}</td><td><b>{rs(c.total)}</b></td></tr>)}</tbody></table></div>
    <h2>Scaling over 24 hours (VM {e.vm})</h2>
    <div className="chart">{e.hours.map((h) => <div key={h.hour} title={`Hour ${h.hour}: need ${h.needed}, serving ${h.serving}`}>
      <i className={h.breach ? "bad" : ""} style={{ height: (h.needed / e.peak) * 100 + "%" }} /><small>{h.hour}</small></div>)}</div>
    <p>The top of the chart is fixed peak provisioning ({e.peak} instances). Red bars are SLA breach hours.</p>
    <p>Over-provisioning waste with fixed capacity: <b>{e.waste.toFixed(1)}%</b>. Saved by scaling: <b>{rs(e.saved)}</b> a month.
      Breach hours: <b>{e.breaches.join(", ") || "none"}</b>.</p>
    <h2>Cheapest mixed plan</h2>
    <p>Reserve {m.base} x VM {m.vm} and add on-demand for peaks: <b>{rs(m.total)}</b> a month.</p>
    <h2>Break-even: cloud and on-premise</h2>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="180" role="img" aria-label="Cumulative cost over months">
      <polyline points={line(0, b.cloud)} fill="none" stroke="#17508f" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <polyline points={line(b.capex, b.upkeep)} fill="none" stroke="#b86e00" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
    <p>Blue: cheapest cloud. Orange: on-premise, paid upfront. Chart covers {end} months. {b.month ? `On-premise becomes cheaper by month ${b.month}.` : "On-premise never becomes cheaper."}</p>
    <button className="noprint" onClick={() => window.print()}>Save report as PDF</button>
  </section>);
}
