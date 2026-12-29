import { ROLL_NO } from "../../lib/config";
export default (req, res) => res.json({ roll_no: ROLL_NO, problem: 2,
  commit: (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 7) });
