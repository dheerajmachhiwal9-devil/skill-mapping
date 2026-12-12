import { Router } from "express";
import User from "../models/User.js";
import Role from "../models/Role.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
router.get("/overview", protect, adminOnly, async (_req, res, next) => {
  try {
    const [students, roles, skillRows] = await Promise.all([
      User.countDocuments({ role: "student" }), Role.countDocuments(),
      User.find({ role: "student" }).select("skills")
    ]);
    const counts = {};
    skillRows.flatMap(u => u.skills).forEach(s => counts[s] = (counts[s] || 0) + 1);
    const topSkills = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0, 8).map(([skill,count]) => ({ skill, count }));
    res.json({ students, roles, topSkills });
  } catch (err) { next(err); }
});
export default router;
