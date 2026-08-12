import { normalize } from "./text";

export interface SectionResult {
  name: string;
  present: boolean;
  /** Whether this section is required for a complete fresher resume. */
  required: boolean;
}

interface SectionRule {
  name: string;
  required: boolean;
  /** Heading-style keywords that indicate the section exists. */
  patterns: string[];
  /** Optional extra test (e.g. an email address proves contact info). */
  extra?: (raw: string) => boolean;
}

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]{2,}/;
const PHONE = /(\+?\d[\d\s().-]{7,}\d)/;

const SECTION_RULES: SectionRule[] = [
  {
    name: "Contact Information",
    required: true,
    patterns: ["contact", "contact information", "personal details"],
    extra: (raw) => EMAIL.test(raw) || PHONE.test(raw),
  },
  {
    name: "Summary / Objective",
    required: false,
    patterns: ["summary", "objective", "career objective", "profile", "about me"],
  },
  { name: "Skills", required: true, patterns: ["skills", "technical skills", "core competencies", "technologies"] },
  { name: "Education", required: true, patterns: ["education", "academic", "qualification", "qualifications"] },
  {
    name: "Experience",
    required: false,
    patterns: ["experience", "work experience", "professional experience", "internship", "internships", "employment"],
  },
  { name: "Projects", required: true, patterns: ["projects", "project work", "academic projects", "personal projects"] },
  { name: "Certifications", required: false, patterns: ["certification", "certifications", "certificates", "courses"] },
  { name: "Languages", required: false, patterns: ["languages known", "languages"] },
];

/**
 * Detects standard resume sections. A section counts as present when one of
 * its heading keywords appears in the extracted text (or when a stronger
 * signal such as an email address is found for contact information).
 */
export function analyzeSections(resumeText: string): SectionResult[] {
  const normalized = normalize(resumeText);

  return SECTION_RULES.map((rule) => {
    const byHeading = rule.patterns.some((pattern) => normalized.includes(` ${pattern} `));
    const byExtra = rule.extra ? rule.extra(resumeText) : false;
    return { name: rule.name, present: byHeading || byExtra, required: rule.required };
  });
}

/**
 * Returns the raw text that follows the Experience / Projects headings.
 * Used to judge how relevant the candidate's practical work is to the job.
 * Falls back to the whole resume when no such heading exists.
 */
export function extractExperienceText(resumeText: string): string {
  const lines = resumeText.split(/\r?\n/);
  const startPattern =
    /^\s*(work\s+)?(experience|professional experience|internships?|employment|projects?|academic projects|personal projects)\s*:?\s*$/i;
  const stopPattern = /^\s*(education|skills|certification|certifications|languages|hobbies|interests|declaration|references)\s*:?\s*$/i;

  const collected: string[] = [];
  let capturing = false;

  for (const line of lines) {
    if (startPattern.test(line)) {
      capturing = true;
      continue;
    }
    if (capturing && stopPattern.test(line)) {
      capturing = false;
      continue;
    }
    if (capturing) collected.push(line);
  }

  const text = collected.join("\n").trim();
  return text.length > 40 ? text : resumeText;
}
