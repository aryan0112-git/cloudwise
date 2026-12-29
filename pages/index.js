import { useState } from "react";
import Link from "next/link";
import { TEMPLATES } from "../lib/config";
import { estimate } from "../lib/calc";
import Result from "../lib/Result";

export default function Home() {
  const [f, setF] = useState({ users: 500, storageGB: 50, dataOutGB: 100, osControl: false, onCampus: false, shared: false });
  const [curve, setCurve] = useState(TEMPLATES["college ERP"].join(", "));
  const [data, setData] = useState(null), [msg, setMsg] = useState(""), [id, setId] = useState(null);
  const body = () => ({ ...f, curve: curve.split(",").map((s) => (s.trim() === "" ? "" : Number(s))) });
  const run = () => { setId(null); try { setData(estimate(body())); setMsg(""); } catch (e) { setData(null); setMsg(e.message); } };
  const save = async () => {
    const r = await fetch("/api/scenarios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body()) });
    const j = await r.json();
    r.ok ? (setId(j.id), setMsg("")) : setMsg(j.error);
  };
  return (<main>
    <h1>CloudWise</h1><p><Link href="/how">How we decide</Link> | <Link href="/compare">Compare scenarios</Link></p>
    {[["users", "Users"], ["storageGB", "Storage (GB)"], ["dataOutGB", "Data out (GB per month)"]].map(([k, l]) =>
      <label key={k}>{l}<input type="number" min="0" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
    <label>Traffic template<select onChange={(e) => setCurve(TEMPLATES[e.target.value].join(", "))}>{Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}</select></label>
    <label>Requests per second, hours 0 to 23<textarea rows="3" value={curve} onChange={(e) => setCurve(e.target.value)} /></label>
    {[["osControl", "I need OS-level control"], ["onCampus", "Data must stay on campus"], ["shared", "Shared by several colleges"]].map(([k, l]) =>
      <label key={k} className="check"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} />{l}</label>)}
    <button onClick={run}>Estimate cost</button> {data && <button onClick={save}>Save scenario</button>}
    {msg && <p role="alert" className="error">{msg}</p>}
    {id && <p>Saved. <Link href={`/scenario/${id}`}>Open scenario {id}</Link></p>}
    {data && <Result data={data} />}
  </main>);
}
