import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlertCircle, ChevronLeft, FileClock, Loader2, Trash2 } from "lucide-react";
import { AnalysisResultView } from "@/components/analysis-result-view";
import { deleteAnalysis, listAnalyses, toAnalysisResult, type StoredAnalysis } from "@/lib/analysis-store";
import { scoreLabel } from "@/lib/analyzer/scoring";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Smart Resume Analyzer" },
      {
        name: "description",
        content: "Review every resume analysis you have run: scores, matched skills, gaps and suggestions.",
      },
      { property: "og:title", content: "History — Smart Resume Analyzer" },
      { property: "og:description", content: "Your saved resume analyses, scores and improvement notes." },
    ],
  }),
  component: HistoryPage,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<StoredAnalysis | null>(null);

  const { data, isLoading, isError } = useQuery({ queryKey: ["analyses"], queryFn: listAnalyses });

  const removeMutation = useMutation({
    mutationFn: deleteAnalysis,
    onSuccess: (_data, id) => {
      if (selected?.id === id) setSelected(null);
      void queryClient.invalidateQueries({ queryKey: ["analyses"] });
    },
  });

  if (selected) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Back to history
        </button>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{selected.resume_filename}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {selected.job_title ? `${selected.job_title} · ` : ""}
          {formatDate(selected.created_at)}
        </p>
        <div className="mt-8">
          <AnalysisResultView
            result={toAnalysisResult(selected)}
            meta={{ filename: selected.resume_filename, pageCount: selected.page_count }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Analysis history</h1>
        <p className="mt-2 text-muted-foreground">Every analysis you have run in this browser.</p>
      </header>

      {isLoading ? (
        <div className="card-surface mt-8 flex items-center gap-2 p-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading your analyses…
        </div>
      ) : isError ? (
        <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/8 p-5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          Your history could not be loaded right now. Please refresh and try again.
        </div>
      ) : !data || data.length === 0 ? (
        <div className="card-surface mt-8 flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <FileClock className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">No analyses yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Once you analyze a resume against a job description, the report will be saved here so you can compare
            versions over time.
          </p>
          <Link
            to="/analyze"
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Run your first analysis
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {data.map((row) => {
            const tone = scoreLabel(row.overall_score).tone;
            return (
              <article
                key={row.id}
                className="card-surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "flex size-14 shrink-0 flex-col items-center justify-center rounded-xl text-sm font-semibold tabular-nums",
                      tone === "success" && "bg-success/12 text-success",
                      tone === "warning" && "bg-warning/18 text-warning-foreground",
                      tone === "destructive" && "bg-destructive/12 text-destructive",
                    )}
                  >
                    {row.overall_score}%
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{row.resume_filename}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {row.job_title ?? "Job title not detected"} · {formatDate(row.created_at)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Skills {row.skills_score}% · Keywords {row.keyword_score}% · Relevance {row.relevance_score}% ·
                      Sections {row.completeness_score}%
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(row)}
                    className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    disabled={removeMutation.isPending}
                    onClick={() => removeMutation.mutate(row.id)}
                    aria-label={`Delete analysis of ${row.resume_filename}`}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
