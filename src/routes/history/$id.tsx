import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { getAnalysis, toAnalysisResult, type StoredAnalysis } from "@/lib/analysis-store";
import { AnalysisResultView } from "@/components/analysis-result-view";

export const Route = createFileRoute("/history/$id")({
  component: HistoryDetailPage,
});

function HistoryDetailPage() {
  const { id } = Route.useParams();
  const [record, setRecord] = useState<StoredAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getAnalysis(id);
        if (!data) {
          setError("Analysis report not found.");
        } else {
          setRecord(data);
        }
      } catch (err) {
        console.error("Failed to load details:", err);
        setError("Could not load analysis details.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="mt-3 text-sm">Loading full report...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link
          to="/history"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to history
        </Link>
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <span>{error || "Report not found."}</span>
        </div>
      </div>
    );
  }

  const analysisResult = toAnalysisResult(record);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to history
      </Link>

      <header className="mt-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {record.job_title || "Analysis Overview"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Resume: <span className="font-medium text-foreground">{record.resume_filename}</span> • Analyzed on{" "}
            {new Date(record.created_at).toLocaleDateString(undefined, {
              dateStyle: "medium",
            })}
          </p>
        </div>
      </header>

      <AnalysisResultView
        result={analysisResult}
        meta={{
          filename: record.resume_filename,
          pageCount: record.page_count,
        }}
      />
    </div>
  );
}