import { AlertTriangle, Check, CircleAlert, Lightbulb, X } from "lucide-react";
import type { AnalysisResult } from "@/lib/analyzer";
import { SCORE_WEIGHTS, scoreLabel } from "@/lib/analyzer/scoring";
import { cn } from "@/lib/utils";

function ScoreRing({ score }: { score: number }) {
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const { label, tone } = scoreLabel(score);
  const stroke =
    tone === "success" ? "var(--color-success)" : tone === "warning" ? "var(--color-warning)" : "var(--color-destructive)";

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-40">
        <svg viewBox="0 0 160 160" className="size-40 -rotate-90">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--color-muted)" strokeWidth="12" />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-semibold tabular-nums">{score}%</span>
          <span className="text-xs text-muted-foreground">match score</span>
        </div>
      </div>
      <span
        className={cn(
          "mt-3 rounded-full px-3 py-1 text-xs font-medium",
          tone === "success" && "bg-success/12 text-success",
          tone === "warning" && "bg-warning/18 text-warning-foreground",
          tone === "destructive" && "bg-destructive/12 text-destructive",
        )}
      >
        {label}
      </span>
    </div>
  );
}

function ScoreBar({ label, value, weight, hint }: { label: string; value: number; weight: number; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-sm font-semibold tabular-nums">{value}%</p>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {hint} · weight {Math.round(weight * 100)}%
      </p>
    </div>
  );
}

export function AnalysisResultView({
  result,
  meta,
}: {
  result: AnalysisResult;
  meta?: { filename: string; pageCount: number } | undefined;
}) {
  const requiredMissing = result.sections.filter((s) => !s.present && s.required).length;

  return (
    <div className="space-y-6">
      {/* Score summary */}
      <section className="card-surface p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
          <ScoreRing score={result.overallScore} />
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Resume match score</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.jobTitle ? (
                  <>
                    Measured against the detected role <span className="font-medium text-foreground">{result.jobTitle}</span>.{" "}
                  </>
                ) : null}
                Weighted from four components: 40% skills, 25% keywords, 20% experience relevance, 15% section
                completeness.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ScoreBar
                label="Skills match"
                value={result.scores.skills}
                weight={SCORE_WEIGHTS.skills}
                hint={`${result.matchedSkills.length} of ${result.matchedSkills.length + result.missingSkills.length} job skills found`}
              />
              <ScoreBar
                label="Keyword match"
                value={result.scores.keywords}
                weight={SCORE_WEIGHTS.keywords}
                hint={`${result.keywords.filter((k) => k.found).length} of ${result.keywords.length} top keywords found`}
              />
              <ScoreBar
                label="Experience / project relevance"
                value={result.scores.relevance}
                weight={SCORE_WEIGHTS.relevance}
                hint="Vocabulary overlap with the posting"
              />
              <ScoreBar
                label="Section completeness"
                value={result.scores.completeness}
                weight={SCORE_WEIGHTS.completeness}
                hint={requiredMissing > 0 ? `${requiredMissing} required section(s) missing` : "All required sections present"}
              />
            </div>
            {meta ? (
              <p className="text-xs text-muted-foreground">
                {meta.filename} · {meta.pageCount} page{meta.pageCount === 1 ? "" : "s"} · {result.wordCount} words
                extracted
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Skills */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-surface p-6">
          <h3 className="text-base font-semibold">Skills found in your resume</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Skills the job description asks for that your resume already mentions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.matchedSkills.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                None of the job's skills were detected in your resume.
              </p>
            ) : (
              result.matchedSkills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 text-sm font-medium text-success"
                >
                  <Check className="size-3.5" />
                  {skill.name}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="card-surface p-6">
          <h3 className="text-base font-semibold">Important skills missing</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Mentioned in the job description but not found in your resume.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.missingSkills.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing missing — your resume covers every skill detected in this posting.
              </p>
            ) : (
              result.missingSkills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-1.5 rounded-full bg-warning/18 px-3 py-1 text-sm font-medium text-warning-foreground"
                >
                  <AlertTriangle className="size-3.5" />
                  {skill.name}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Keywords */}
      <section className="card-surface p-6">
        <h3 className="text-base font-semibold">Job description keywords</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          The most frequent meaningful words in the posting, and whether they appear in your resume. Frequent words
          count for more in the keyword score.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {result.keywords.map((keyword) => (
            <div
              key={keyword.word}
              className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
            >
              <span className="flex items-center gap-2 text-sm">
                {keyword.found ? (
                  <Check className="size-4 shrink-0 text-success" />
                ) : (
                  <X className="size-4 shrink-0 text-destructive" />
                )}
                <span className={keyword.found ? "" : "text-muted-foreground"}>{keyword.word}</span>
              </span>
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
                ×{keyword.count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Sections */}
      <section className="card-surface p-6">
        <h3 className="text-base font-semibold">Resume section analysis</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Detected by looking for standard headings in the extracted text.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {result.sections.map((section) => (
            <div
              key={section.name}
              className={cn(
                "rounded-lg border px-3 py-2.5",
                section.present ? "border-success/30 bg-success/8" : "border-warning/40 bg-warning/10",
              )}
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                {section.present ? (
                  <Check className="size-4 text-success" />
                ) : (
                  <AlertTriangle className="size-4 text-warning-foreground" />
                )}
                {section.name}
              </div>
              <p className="mt-0.5 pl-6 text-xs text-muted-foreground">
                {section.present ? "Present" : section.required ? "Missing · recommended" : "Missing · optional"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Suggestions */}
      <section className="card-surface p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Lightbulb className="size-4 text-primary" />
          Suggestions for this job
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Each suggestion is triggered by something measured above.
        </p>
        <ul className="mt-4 space-y-3">
          {result.suggestions.length === 0 ? (
            <li className="text-sm text-muted-foreground">
              No issues found — your resume covers this job description well.
            </li>
          ) : (
            result.suggestions.map((suggestion) => (
              <li key={suggestion.title} className="rounded-lg border border-border p-4">
                <div className="flex items-start gap-3">
                  <CircleAlert
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      suggestion.severity === "high" && "text-destructive",
                      suggestion.severity === "medium" && "text-warning-foreground",
                      suggestion.severity === "low" && "text-muted-foreground",
                    )}
                  />
                  <div>
                    <p className="text-sm font-medium">{suggestion.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{suggestion.detail}</p>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
