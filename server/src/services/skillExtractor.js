// Explainable keyword baseline. Add/modify terms as your project dataset grows.
export const SKILL_DICTIONARY = [
  "C++", "C", "Java", "Python", "JavaScript", "TypeScript", "React", "Node.js",
  "Express", "MongoDB", "SQL", "MySQL", "PostgreSQL", "HTML", "CSS",
  "Machine Learning", "Deep Learning", "Artificial Intelligence", "NLP",
  "Data Structures", "Algorithms", "Git", "GitHub", "Docker", "AWS",
  "Cybersecurity", "Computer Networks", "Operating Systems", "Linux",
  "Excel", "Power BI", "Tableau", "Figma", "REST API", "Flask", "Django"
];

export function extractSkills(text = "") {
  const normalized = text.toLowerCase();
  return SKILL_DICTIONARY.filter(skill => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9+#.])${escaped}($|[^a-z0-9+#.])`, "i").test(normalized);
  });
}

export function analyzeGap(userSkills = [], requiredSkills = []) {
  const have = new Set(userSkills.map(s => s.toLowerCase()));
  const matched = requiredSkills.filter(s => have.has(s.toLowerCase()));
  const missing = requiredSkills.filter(s => !have.has(s.toLowerCase()));
  const score = requiredSkills.length ? Math.round((matched.length / requiredSkills.length) * 100) : 0;
  return { score, matched, missing };
}
