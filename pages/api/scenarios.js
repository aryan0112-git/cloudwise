import { db } from "../../lib/db";
import { parse } from "../../lib/calc";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  let input;
  try { input = parse(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
  try {
    const sql = await db();
    const [row] = await sql`INSERT INTO scenarios (input) VALUES (${JSON.stringify(input)}) RETURNING id`;
    res.json(row);
  } catch { res.status(500).json({ error: "Could not save. Check DATABASE_URL." }); }
}
