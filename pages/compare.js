import Link from "next/link";
import { db } from "../lib/db";
import { estimate } from "../lib/calc";
import Result from "../lib/Result";
export async function getServerSideProps({ query }) {
  const ids = [query.a, query.b].filter((x) => /^\d{1,9}$/.test(x));
  if (ids.length < 2) return { props: { items: [] } };
  const sql = await db();
  const items = [];
  for (const id of ids) {
    const [row] = await sql`SELECT input FROM scenarios WHERE id = ${id}`;
    if (row) items.push({ id, data: estimate(row.input) });
  }
  return { props: { items } };
}
export default ({ items }) => (<main className="wide"><Link href="/">New estimate</Link><h1>Compare scenarios</h1>
  <form><label>First scenario number<input name="a" required /></label><label>Second scenario number<input name="b" required /></label><button>Compare</button></form>
  <div className="two">{items.map((i, n) => <div key={n}><h3>Scenario {i.id}</h3><Result data={i.data} /></div>)}</div></main>);
