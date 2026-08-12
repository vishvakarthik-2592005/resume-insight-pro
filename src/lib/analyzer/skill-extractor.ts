import { SKILL_DICTIONARY, type Skill } from "./skills";
import { containsPhrase, normalize } from "./text";

export interface DetectedSkill {
  name: string;
  category: Skill["category"];
}

/**
 * Detects dictionary skills inside a block of text.
 * A skill counts as detected when any of its aliases appears as a whole phrase.
 */
export function extractSkills(text: string): DetectedSkill[] {
  const normalized = normalize(text);
  const found: DetectedSkill[] = [];

  for (const skill of SKILL_DICTIONARY) {
    const hit = skill.aliases.some((alias) => containsPhrase(normalized, alias));
    if (hit) found.push({ name: skill.name, category: skill.category });
  }

  return found.sort((a, b) => a.name.localeCompare(b.name));
}

/** Skills required by the job description, split into matched and missing. */
export function compareSkills(resumeText: string, jobText: string) {
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobText);
  const resumeNames = new Set(resumeSkills.map((s) => s.name));

  return {
    resumeSkills,
    jobSkills,
    matched: jobSkills.filter((s) => resumeNames.has(s.name)),
    missing: jobSkills.filter((s) => !resumeNames.has(s.name)),
    /** Skills on the resume that the job description never mentions. */
    extra: resumeSkills.filter((s) => !jobSkills.some((j) => j.name === s.name)),
  };
}
