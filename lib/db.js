import { neon } from "@neondatabase/serverless";
export async function db() {
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS scenarios (id SERIAL PRIMARY KEY, input JSONB NOT NULL)`;
  return sql;
}
