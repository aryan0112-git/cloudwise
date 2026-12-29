import Link from "next/link";
const rules = ["OS control needed: IaaS.", "Otherwise, 50 or fewer users and data may leave campus: SaaS.", "Otherwise: PaaS.",
  "Data on campus and peak at least twice the average: Hybrid.", "Data on campus and steady load: Private.",
  "Not on campus but shared by several colleges: Community.", "Otherwise: Public."];
const assumptions = ["The 24-hour curve repeats every day.", "Scaling down is immediate; scaling up takes one hour to serve.",
  "Storage and transfer apply to IaaS and PaaS only.", "On-premise is sized for the peak at 70% utilisation."];
export default () => (<main><Link href="/">New estimate</Link><h1>How we decide</h1>
  <ol>{rules.map((r) => <li key={r}>{r}</li>)}</ol><h2>Assumptions</h2><ul>{assumptions.map((r) => <li key={r}>{r}</li>)}</ul></main>);
