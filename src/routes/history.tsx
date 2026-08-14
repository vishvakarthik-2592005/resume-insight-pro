import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Clock, FileText, Trash2, ArrowRight, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { listAnalyses, deleteAnalysis, toAnalysisResult, type StoredAnalysis } from "@/lib/analysis-store";
import { AnalysisResultView } from "@/components/analysis-result-view";

export const Route = createFileRoute("/history")({
  component: HistoryPage,
});

function HistoryPage() {
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<StoredAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAnalyses();
      setAnalyses(data);
    } catch (err) {
      console.error("Failed to load history:", err);
      setError("Could not load your analysis history. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await deleteAnalysis(id);
      setAnalyses((prev) => prev.filter((item) => item.id !== id));
      if (selectedAnalysis?.id === id) {
        setSelectedAnalysis(null);
      }
    } catch (err) {
      console.error("Failed to delete item:", err);
    }
  };

  // 1. Detailed View Mode
  if (selectedAnalysis) {
    const analysisResult = toAnalysisResult(selectedAnalysis);

    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={() => setSelectedAnalysis(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          Back to history list
        </button>

        <header className="mt-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {selectedAnalysis.job_title || "Analysis Overview"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Resume: <span className="font-medium text-foreground">{selectedAnalysis.resume_filename}</span> • Analyzed on{" "}
              {new Date(selectedAnalysis.created_at).toLocaleDateString(undefined, {
                dateStyle: "medium",
              })}
            </p>
          </div>
        </header>

        <AnalysisResultView
          result={analysisResult}
          meta={{
            filename: selectedAnalysis.resume_filename,
            pageCount: selectedAnalysis.page_count,
          }}
        />
      </div>
    );
  }

  // 2. Main History Grid Mode
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Analysis History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your previous resume match reports.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          New Analysis
          <ArrowRight className="size-4" />
        </Link>
      </header>

      <main className="mt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="mt-3 text-sm">Fetching history...</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="size-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : analyses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
              <Clock className="size-6 text-muted-foreground" />
            </div>
            <h2 className="mt-4 text-base font-semibold">No history found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              You haven't analyzed any resumes on this browser yet.
            </p>
            <Link
              to="/analyze"
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              Analyze a Resume
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {analyses.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedAnalysis(item)}
                className="group relative flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <FileText className="size-4" />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => void handleDelete(e, item.id)}
                      className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      title="Delete entry"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-semibold text-base truncate group-hover:text-primary transition-colors">
                    {item.job_title || "General Analysis"}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.resume_filename}
                  </p>

                  <div className="mt-4 flex items-baseline justify-between border-t border-border/60 pt-3">
                    <span className="text-xs text-muted-foreground">Match Score</span>
                    <span className="text-xl font-bold text-primary">
                      {item.overall_score}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                  <span>
                    {new Date(item.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 text-primary font-medium">
                    View report →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}