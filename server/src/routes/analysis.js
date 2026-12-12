import { Router } from "express";
import Role from "../models/Role.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { analyzeGap } from "../services/skillExtractor.js";

const router = Router();

router.get("/roles", protect, async (_req, res, next) => {
  try { res.json({ roles: await Role.find().sort({ title: 1 }) }); } catch (err) { next(err); }
});

router.get("/gap/:roleId", protect, async (req, res, next) => {
  try {
    const [user, role] = await Promise.all([User.findById(req.user.id), Role.findById(req.params.roleId)]);
    if (!role) return res.status(404).json({ message: "Role not found." });
    const result = analyzeGap(user.skills, role.requiredSkills);
    const roadmap = result.missing.map((skill, index) => ({
      skill, priority: index < 2 ? "High" : "Medium",
      suggestion: `Learn ${skill}, complete a small practical project, and add it to your portfolio.`
    }));
    res.json({ role, userSkills: user.skills, ...result, roadmap });
  } catch (err) { next(err); }
});

export default router;
