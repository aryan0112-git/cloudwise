import { estimate } from "../../lib/calc";
export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  try { res.json(estimate(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
}
