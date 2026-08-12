import type { KeywordMatch } from "./keyword-analyzer";
import type { DetectedSkill } from "./skill-extractor";
import type { SectionResult } from "./sections";

export interface Suggestion {
  title: string;
  detail: string;
  severity: "high" | "medium" | "low";
}

/**
 * Rule-based suggestions. Every rule fires only because of something the
 * analysis actually measured — there is no generic filler advice.
 */
export function buildSuggestions(input: {
  missingSkills: DetectedSkill[];
  matchedSkills: DetectedSkill[];
  sections: SectionResult[];
  keywords: KeywordMatch[];
  wordCount: number;
  scores: { skills: number; keywords: number; relevance: number; completeness: number };
}): Suggestion[] {
  const { missingSkills, matchedSkills, sections, keywords, wordCount, scores } = input;
  const suggestions: Suggestion[] = [];
  const has = (name: string) => sections.find((s) => s.name === name)?.present ?? false;

  if (missingSkills.length > 0) {
    const top = missingSkills.slice(0, 4).map((s) => s.name);
    suggestions.push({
      title: `Address ${top.length} skill${top.length > 1 ? "s" : ""} the job asks for`,
      detail: `The job description mentions ${top.join(", ")}${
        missingSkills.length > top.length ? ` and ${missingSkills.length - top.length} more` : ""
      }, but ${top.length > 1 ? "they are" : "it is"} not in your resume. If you have used ${
        top.length > 1 ? "any of them" : "it"
      } in coursework or projects, add ${top.length > 1 ? "them" : "it"} to your Skills section and mention where you applied ${
        top.length > 1 ? "them" : "it"
      }.`,
      severity: "high",
    });
  }

  if (!has("Projects")) {
    suggestions.push({
      title: "Add a Projects section",
      detail:
        "No Projects heading was detected. For a fresher this is the strongest section you have — add 2–3 technical projects with the tech stack used and one line on what the project does.",
      severity: "high",
    });
  }

  if (!has("Experience")) {
    suggestions.push({
      title: "Show practical exposure instead of job experience",
      detail:
        "No internship or work experience was detected. Add internships, freelance work, hackathons, open-source contributions or lab/coursework where you built something real.",
      severity: "medium",
    });
  }

  if (!has("Skills")) {
    suggestions.push({
      title: "Add a clearly labelled Skills section",
      detail:
        "Recruiters and resume screening tools look for a 'Skills' heading. Group your skills as Languages, Web, Databases and Tools so they are easy to scan.",
      severity: "high",
    });
  }

  if (!has("Contact Information")) {
    suggestions.push({
      title: "Add contact details",
      detail:
        "No email address or phone number was found in the extracted text. Add your email, phone, GitHub and LinkedIn at the top of the resume.",
      severity: "high",
    });
  }

  if (!has("Certifications")) {
    suggestions.push({
      title: "Consider listing certifications",
      detail:
        "No certifications were detected. Relevant online certifications (cloud, databases, a language course) help a fresher resume look credible.",
      severity: "low",
    });
  }

  if (!has("Summary / Objective")) {
    suggestions.push({
      title: "Add a two-line summary",
      detail:
        "A short objective at the top lets you mirror the job title and the top skills of this job description immediately.",
      severity: "low",
    });
  }

  const missedKeywords = keywords.filter((k) => !k.found).slice(0, 6).map((k) => k.word);
  if (missedKeywords.length >= 3) {
    suggestions.push({
      title: "Mirror the vocabulary of the job description",
      detail: `Frequent words from the posting such as ${missedKeywords.join(
        ", ",
      )} do not appear in your resume. Where they honestly apply to your work, use the same wording so keyword screens pick it up.`,
      severity: "medium",
    });
  }

  if (scores.relevance < 40) {
    suggestions.push({
      title: "Make your project descriptions more specific",
      detail:
        "Your experience/projects text has little vocabulary in common with this job. Rewrite each bullet to name the technology, what you built and a measurable result (for example: 'Built a Flask REST API serving 5 endpoints backed by MySQL').",
      severity: "medium",
    });
  }

  if (wordCount > 0 && wordCount < 200) {
    suggestions.push({
      title: "Your resume looks thin",
      detail: `Only ${wordCount} words were extracted. Aim for roughly 350–600 words on a one-page fresher resume so each section has real content.`,
      severity: "medium",
    });
  } else if (wordCount > 1100) {
    suggestions.push({
      title: "Tighten the resume",
      detail: `${wordCount} words were extracted, which is long for a fresher. Keep it to one page and cut anything not relevant to this role.`,
      severity: "low",
    });
  }

  if (matchedSkills.length > 0 && scores.skills >= 70) {
    suggestions.push({
      title: "Lead with your matching skills",
      detail: `You already match ${matchedSkills.length} of the job's skills (${matchedSkills
        .slice(0, 5)
        .map((s) => s.name)
        .join(", ")}). Move these to the top of your Skills section and reference them in your project bullets.`,
      severity: "low",
    });
  }

  const order = { high: 0, medium: 1, low: 2 } as const;
  return suggestions.sort((a, b) => order[a.severity] - order[b.severity]);
}
