import { Router } from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { opportunities } from "../data/opportunities.js";

const router = Router();
router.get("/", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const skills = new Set(user.skills.map(s => s.toLowerCase()));
    const results = opportunities.map(item => {
      const matched = item.skills.filter(s => skills.has(s.toLowerCase()));
      return { ...item, matchedSkills: matched, matchScore: Math.round(matched.length / item.skills.length * 100) };
    }).sort((a, b) => b.matchScore - a.matchScore);
    res.json({ opportunities: results, sampleData: true });
  } catch (err) { next(err); }
});
export default router;
