import type { KeywordMatch } from "./keyword-analyzer";
import type { DetectedSkill } from "./skill-extractor";
import type { SectionResult } from "./sections";
import { STOP_WORDS, stem, tokenize } from "./text";

/**
 * SCORING MODEL (transparent and deterministic)
 *
 *   Overall = 40% Skills match
 *           + 25% Keyword match
 *           + 20% Experience / project relevance
 *           + 15% Section completeness
 *
 * Every component is a percentage between 0 and 100 derived only from the
 * uploaded resume and the pasted job description. Nothing is random.
 */
export const SCORE_WEIGHTS = {
  skills: 0.4,
  keywords: 0.25,
  relevance: 0.2,
  completeness: 0.15,
} as const;

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

/** Share of the skills required by the job that the resume actually mentions. */
export function scoreSkills(matched: DetectedSkill[], jobSkills: DetectedSkill[]): number {
  if (jobSkills.length === 0) return 0;
  return clampPercent((matched.length / jobSkills.length) * 100);
}

/**
 * Share of the job description's important keywords found in the resume,
 * weighted by how often each keyword appears in the job description
 * (a word repeated 5 times matters more than one mentioned once).
 */
export function scoreKeywords(keywords: KeywordMatch[]): number {
  if (keywords.length === 0) return 0;
  const total = keywords.reduce((sum, k) => sum + k.count, 0);
  const hit = keywords.filter((k) => k.found).reduce((sum, k) => sum + k.count, 0);
  return clampPercent((hit / total) * 100);
}

/**
 * How well the Experience/Projects part of the resume overlaps with the
 * vocabulary of the job description (a simple token-overlap measure).
 */
export function scoreRelevance(experienceText: string, jobText: string): number {
  const jobTokens = new Set(
    tokenize(jobText)
      .filter((t) => !STOP_WORDS.has(t) && t.length > 3)
      .map(stem),
  );
  if (jobTokens.size === 0) return 0;

  const experienceTokens = new Set(
    tokenize(experienceText)
      .filter((t) => !STOP_WORDS.has(t) && t.length > 3)
      .map(stem),
  );
  if (experienceTokens.size === 0) return 0;

  let overlap = 0;
  for (const token of jobTokens) if (experienceTokens.has(token)) overlap += 1;

  // Overlap of ~35% of the job vocabulary is already an excellent resume,
  // so the ratio is scaled and capped at 100.
  return clampPercent((overlap / jobTokens.size) * 100 * 2.8);
}

/** Required sections are worth double the weight of optional ones. */
export function scoreCompleteness(sections: SectionResult[]): number {
  const total = sections.reduce((sum, s) => sum + (s.required ? 2 : 1), 0);
  const earned = sections.reduce((sum, s) => sum + (s.present ? (s.required ? 2 : 1) : 0), 0);
  return clampPercent((earned / total) * 100);
}

export function scoreOverall(parts: {
  skills: number;
  keywords: number;
  relevance: number;
  completeness: number;
}): number {
  return clampPercent(
    parts.skills * SCORE_WEIGHTS.skills +
      parts.keywords * SCORE_WEIGHTS.keywords +
      parts.relevance * SCORE_WEIGHTS.relevance +
      parts.completeness * SCORE_WEIGHTS.completeness,
  );
}

export function scoreLabel(score: number): { label: string; tone: "success" | "warning" | "destructive" } {
  if (score >= 75) return { label: "Strong match", tone: "success" };
  if (score >= 50) return { label: "Partial match", tone: "warning" };
  return { label: "Needs work", tone: "destructive" };
}
