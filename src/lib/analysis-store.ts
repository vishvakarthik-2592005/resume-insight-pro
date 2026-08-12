import {
  deleteAnalysisFn,
  getAnalysisFn,
  listAnalysesFn,
  saveAnalysisFn,
} from "@/lib/analyses.functions";
import type { AnalysisResult } from "@/lib/analyzer";
import type { DetectedSkill, KeywordMatch, SectionResult, Suggestion } from "@/lib/analyzer";

/**
 * Data-access layer for saved analyses. All database calls run server-side so
 * the browser can only ever touch rows belonging to its own device id.
 */

const DEVICE_KEY = "sra-device-id";

/** A stable per-browser id so the History page only shows this user's runs. */
export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export interface StoredAnalysis {
  id: string;
  resume_filename: string;
  job_title: string | null;
  overall_score: number;
  skills_score: number;
  keyword_score: number;
  relevance_score: number;
  completeness_score: number;
  matched_skills: DetectedSkill[];
  missing_skills: DetectedSkill[];
  keywords: KeywordMatch[];
  sections: SectionResult[];
  suggestions: Suggestion[];
  word_count: number;
  page_count: number;
  created_at: string;
}

export async function saveAnalysis(input: {
  result: AnalysisResult;
  filename: string;
  pageCount: number;
}): Promise<string> {
  const { result, filename, pageCount } = input;

  const { id } = await saveAnalysisFn({
    data: {
      deviceId: getDeviceId(),
      resume_filename: filename,
      job_title: result.jobTitle,
      overall_score: result.overallScore,
      skills_score: result.scores.skills,
      keyword_score: result.scores.keywords,
      relevance_score: result.scores.relevance,
      completeness_score: result.scores.completeness,
      matched_skills: result.matchedSkills,
      missing_skills: result.missingSkills,
      keywords: result.keywords,
      sections: result.sections,
      suggestions: result.suggestions,
      word_count: result.wordCount,
      page_count: pageCount,
    },
  });

  return id;
}

export async function listAnalyses(): Promise<StoredAnalysis[]> {
  const rows = await listAnalysesFn({ data: { deviceId: getDeviceId() } });
  return rows as unknown as StoredAnalysis[];
}

export async function getAnalysis(id: string): Promise<StoredAnalysis | null> {
  const row = await getAnalysisFn({ data: { deviceId: getDeviceId(), id } });
  return (row as unknown as StoredAnalysis) ?? null;
}

export async function deleteAnalysis(id: string): Promise<void> {
  await deleteAnalysisFn({ data: { deviceId: getDeviceId(), id } });
}


/** Turns a saved row back into the shape the results dashboard renders. */
export function toAnalysisResult(row: StoredAnalysis): AnalysisResult {
  return {
    overallScore: row.overall_score,
    scores: {
      skills: row.skills_score,
      keywords: row.keyword_score,
      relevance: row.relevance_score,
      completeness: row.completeness_score,
    },
    matchedSkills: row.matched_skills ?? [],
    missingSkills: row.missing_skills ?? [],
    resumeSkills: row.matched_skills ?? [],
    keywords: row.keywords ?? [],
    sections: row.sections ?? [],
    suggestions: row.suggestions ?? [],
    jobTitle: row.job_title,
    wordCount: row.word_count,
  };
}
