import { STOP_WORDS, normalize, stem, tokenize } from "./text";

export interface KeywordMatch {
  word: string;
  /** How many times the keyword appears in the job description. */
  count: number;
  found: boolean;
}

/**
 * Extracts the most important words from a job description using term
 * frequency: tokenize -> drop stop words -> count -> keep the top N.
 * Ties are broken alphabetically so the result is always deterministic.
 */
export function extractKeywords(jobText: string, limit = 20): { word: string; count: number }[] {
  const counts = new Map<string, { word: string; count: number }>();

  for (const token of tokenize(jobText)) {
    if (STOP_WORDS.has(token) || token.length < 3) continue;
    const key = stem(token);
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { word: token, count: 1 });
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
}

/** Checks each job keyword against the resume text (stem-aware). */
export function matchKeywords(resumeText: string, jobText: string, limit = 20): KeywordMatch[] {
  const resumeStems = new Set(tokenize(resumeText).map(stem));
  const normalizedResume = normalize(resumeText);

  return extractKeywords(jobText, limit).map(({ word, count }) => ({
    word,
    count,
    found: resumeStems.has(stem(word)) || normalizedResume.includes(` ${word} `),
  }));
}

/**
 * Best-effort job title detection: scans the first lines of the job
 * description for a common role pattern. Returns null when unsure —
 * we never invent a title.
 */
export function detectJobTitle(jobText: string): string | null {
  const rolePattern =
    /(software|backend|back-end|frontend|front-end|full[\s-]?stack|web|cloud|devops|data|machine learning|ml|ai|python|java|qa|test|mobile|android|ios|security|network|system|systems|support|business)?\s*(engineer|developer|analyst|scientist|intern|internship|administrator|architect|consultant|specialist|trainee|associate)/i;

  const lines = jobText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);

  for (const line of lines) {
    if (line.length > 80) continue;
    const match = line.match(rolePattern);
    if (match) {
      return match[0]
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
        .trim();
    }
  }

  const anywhere = jobText.match(rolePattern);
  if (anywhere) {
    return anywhere[0]
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
      .trim();
  }

  return null;
}
