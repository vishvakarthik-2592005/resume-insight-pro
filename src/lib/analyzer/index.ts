import { detectJobTitle, matchKeywords, type KeywordMatch } from "./keyword-analyzer";
import { analyzeSections, extractExperienceText, type SectionResult } from "./sections";
import { compareSkills, type DetectedSkill } from "./skill-extractor";
import {
  SCORE_WEIGHTS,
  scoreCompleteness,
  scoreKeywords,
  scoreOverall,
  scoreRelevance,
  scoreSkills,
} from "./scoring";
import { buildSuggestions, type Suggestion } from "./suggestions";
import { countWords } from "./text";

export interface AnalysisResult {
  overallScore: number;
  scores: { skills: number; keywords: number; relevance: number; completeness: number };
  matchedSkills: DetectedSkill[];
  missingSkills: DetectedSkill[];
  resumeSkills: DetectedSkill[];
  keywords: KeywordMatch[];
  sections: SectionResult[];
  suggestions: Suggestion[];
  jobTitle: string | null;
  wordCount: number;
}

/**
 * The full pipeline:
 * resume text + job description
 *   -> skill comparison
 *   -> keyword comparison
 *   -> section detection
 *   -> weighted scoring
 *   -> rule-based suggestions
 */
export function analyzeResume(resumeText: string, jobText: string): AnalysisResult {
  const { matched, missing, resumeSkills, jobSkills } = compareSkills(resumeText, jobText);
  const keywords = matchKeywords(resumeText, jobText, 20);
  const sections = analyzeSections(resumeText);
  const experienceText = extractExperienceText(resumeText);
  const wordCount = countWords(resumeText);

  const scores = {
    skills: scoreSkills(matched, jobSkills),
    keywords: scoreKeywords(keywords),
    relevance: scoreRelevance(experienceText, jobText),
    completeness: scoreCompleteness(sections),
  };

  return {
    overallScore: scoreOverall(scores),
    scores,
    matchedSkills: matched,
    missingSkills: missing,
    resumeSkills,
    keywords,
    sections,
    suggestions: buildSuggestions({
      missingSkills: missing,
      matchedSkills: matched,
      sections,
      keywords,
      wordCount,
      scores,
    }),
    jobTitle: detectJobTitle(jobText),
    wordCount,
  };
}

export { SCORE_WEIGHTS };
export type { DetectedSkill, KeywordMatch, SectionResult, Suggestion };
