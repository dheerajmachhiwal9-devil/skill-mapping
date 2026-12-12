import Role from "../models/Role.js";

export const starterRoles = [
  { title: "Frontend Developer", category: "Web Development", requiredSkills: ["HTML", "CSS", "JavaScript", "React", "Git", "REST API"], description: "Build accessible and responsive web interfaces." },
  { title: "Backend Developer", category: "Software Engineering", requiredSkills: ["JavaScript", "Node.js", "Express", "MongoDB", "SQL", "REST API", "Git"], description: "Build APIs, services, and database-backed applications." },
  { title: "Python Developer", category: "Software Engineering", requiredSkills: ["Python", "SQL", "Git", "REST API", "Data Structures"], description: "Develop Python applications and services." },
  { title: "AI/ML Intern", category: "Artificial Intelligence", requiredSkills: ["Python", "Machine Learning", "Deep Learning", "NLP", "SQL"], description: "Work with data and machine-learning workflows." },
  { title: "Cybersecurity Analyst", category: "Cybersecurity", requiredSkills: ["Cybersecurity", "Computer Networks", "Linux", "Operating Systems", "Python"], description: "Assist with security monitoring and risk analysis." }
];

export async function seedRoles() {
  for (const role of starterRoles) {
    await Role.updateOne({ title: role.title }, { $setOnInsert: role }, { upsert: true });
  }
}
