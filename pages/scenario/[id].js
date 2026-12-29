import Link from "next/link";
import { db } from "../../lib/db";
import { estimate } from "../../lib/calc";
import Result from "../../lib/Result";
export async function getServerSideProps({ params }) {
  if (!/^\d{1,9}$/.test(params.id)) return { notFound: true };
  const sql = await db();
  const [row] = await sql`SELECT input FROM scenarios WHERE id = ${params.id}`;
  return row ? { props: { id: params.id, data: estimate(row.input) } } : { notFound: true };
}
export default ({ id, data }) => <main><Link href="/">New estimate</Link><h1>Scenario {id}</h1><Result data={data} /></main>;
