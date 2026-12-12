import { Router } from "express";
import multer from "multer";
import pdf from "pdf-parse";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { extractSkills } from "../services/skillExtractor.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => file.mimetype === "application/pdf" ? cb(null, true) : cb(new Error("Only PDF resumes are supported."))
});

router.get("/", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password -resumeText");
    res.json({ user });
  } catch (err) { next(err); }
});

router.put("/", protect, async (req, res, next) => {
  try {
    const { name, college, branch, year, skills } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, {
      ...(name ? { name } : {}), ...(college !== undefined ? { college } : {}),
      ...(branch ? { branch } : {}), ...(year ? { year } : {}),
      ...(Array.isArray(skills) ? { skills: skills.map(String).slice(0, 60) } : {})
    }, { new: true }).select("-password -resumeText");
    res.json({ user });
  } catch (err) { next(err); }
});

router.post("/resume", protect, upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a PDF file." });
    const parsed = await pdf(req.file.buffer);
    const resumeText = (parsed.text || "").slice(0, 50000);
    if (!resumeText.trim()) return res.status(422).json({ message: "No selectable text found. Image-only scanned PDFs are not supported yet." });
    const detected = extractSkills(resumeText);
    const user = await User.findByIdAndUpdate(req.user.id, {
      resumeText, resumeFileName: req.file.originalname, skills: detected
    }, { new: true }).select("-password -resumeText");
    res.json({ message: "Resume analyzed successfully.", skills: detected, user });
  } catch (err) { next(err); }
});

export default router;
