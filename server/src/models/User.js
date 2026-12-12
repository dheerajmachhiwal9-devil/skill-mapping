import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  college: { type: String, default: "" },
  branch: { type: String, default: "Computer Science" },
  year: { type: String, default: "1st Year" },
  role: { type: String, enum: ["student", "admin"], default: "student" },
  skills: { type: [String], default: [] },
  resumeText: { type: String, default: "" },
  resumeFileName: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
