import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
  category: { type: String, default: "Technology" },
  requiredSkills: { type: [String], default: [] },
  description: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Role", roleSchema);
