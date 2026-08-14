import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { AlertCircle, ChevronDown, FileText, Loader2, Trash2, UploadCloud, X } from "lucide-react";
import { AnalysisResultView } from "@/components/analysis-result-view";
import { analyzeResume, type AnalysisResult } from "@/lib/analyzer";
import { PdfError, extractPdfText, formatBytes, validatePdfFile } from "@/lib/pdf";
import { saveAnalysis } from "@/lib/analysis-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Analyze Resume — Smart Resume Analyzer" },
      {
        name: "description",
        content:
          "Upload a resume PDF and paste a job description to get a match score, missing skills, keyword gaps and targeted suggestions.",
      },
      { property: "og:title", content: "Analyze Resume — Smart Resume Analyzer" },
      {
        property: "og:description",
        content: "Upload a resume PDF, paste a job description, get a transparent match report.",
      },
    ],
  }),
  component: AnalyzePage,
});

const STAGES = ["Extracting resume text…", "Analyzing skills…", "Comparing with job description…", "Preparing results…"];

interface ResumeFileState {
  file: File;
  text: string;
  pageCount: number;
}

function AnalyzePage() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const [resume, setResume] = useState<ResumeFileState | null>(null);
  const [jobText, setJobText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  const [stage, setStage] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showText, setShowText] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setSaveNote(null);

    const validationError = validatePdfFile(file);
    if (validationError) {
      setResume(null);
      setError(validationError);
      return;
    }

    setReading(true);
    try {
      const { text, pageCount } = await extractPdfText(file);
      setResume({ file, text, pageCount });
    } catch (err) {
      setResume(null);
      setError(
        err instanceof PdfError
          ? err.message
          : "Something went wrong while reading that PDF. Please try another file.",
      );
    } finally {
      setReading(false);
    }
  }, []);

  const runAnalysis = async () => {
    if (!resume || jobText.trim().length < 30) return;
    setError(null);
    setSaveNote(null);
    setResult(null);

    try {
      for (let i = 0; i < STAGES.length; i += 1) {
        setStage(i);
        await new Promise((resolve) => setTimeout(resolve, 220));
      }

      const analysis = analyzeResume(resume.text, jobText);
      setResult(analysis);
      setStage(null);

      try {
        await saveAnalysis({ result: analysis, filename: resume.file.name, pageCount: resume.pageCount });
        await queryClient.invalidateQueries({ queryKey: ["analyses"] });
        setSaveNote("Saved to your history.");
      } catch (saveErr) {
        console.error("DETAILED SAVE ERROR:", saveErr);
        setSaveNote(`Save failed: ${saveErr instanceof Error ? saveErr.message : String(saveErr)}`);
      }
    } catch {
      setStage(null);
      setError("The analysis could not be completed. Please try again.");
    }
  };

  const clearAll = () => {
    setResume(null);
    setJobText("");
    setResult(null);
    setError(null);
    setSaveNote(null);
    setShowText(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const jobReady = jobText.trim().length >= 30;
  const canAnalyze = Boolean(resume) && jobReady && stage === null && !reading;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Analyze your resume</h1>
        <p className="mt-2 text-muted-foreground">
          Upload your resume as a PDF and paste the job description you are targeting.
        </p>
      </header>

      <section className="card-surface mt-8 p-6 sm:p-8">
        {/* Upload */}
        <h2 className="text-base font-semibold">1. Upload resume (PDF)</h2>
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={cn(
            "mt-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors",
            dragging ? "border-primary bg-accent" : "border-border bg-muted/40",
          )}
        >
          {reading ? (
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary" />
              Reading your PDF…
            </div>
          ) : resume ? (
            <div className="flex flex-col items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <FileText className="size-5" />
              </span>
              <div>
                <p className="text-sm font-medium">{resume.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(resume.file.size)} · {resume.pageCount} page{resume.pageCount === 1 ? "" : "s"} ·{" "}
                  {resume.text.split(/\s+/).filter(Boolean).length} words extracted
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResume(null);
                  setResult(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
              >
                <X className="size-3.5" />
                Remove file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <UploadCloud className="size-5" />
              </span>
              <div>
                <p className="text-sm font-medium">Drag and drop your resume here</p>
                <p className="text-xs text-muted-foreground">Text-based PDF only, up to 5 MB</p>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Browse files
              </button>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
        </div>

        {resume ? (
          <div className="mt-3 rounded-lg border border-border">
            <button
              type="button"
              onClick={() => setShowText((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
            >
              View extracted text
              <ChevronDown className={cn("size-4 transition-transform", showText && "rotate-180")} />
            </button>
            {showText ? (
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap border-t border-border p-4 text-xs leading-relaxed text-muted-foreground">
                {resume.text}
              </pre>
            ) : null}
          </div>
        ) : null}

        {/* Job description */}
        <h2 className="mt-8 text-base font-semibold">2. Paste the job description</h2>
        <textarea
          value={jobText}
          onChange={(event) => setJobText(event.target.value)}
          rows={10}
          placeholder="Paste the full job description here — responsibilities, required skills, qualifications…"
          className="mt-3 w-full resize-y rounded-xl border border-input bg-surface p-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {jobText.trim().length} characters {jobReady ? "" : "· at least 30 characters needed"}
        </p>

        {error ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/8 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canAnalyze}
            onClick={() => void runAnalysis()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {stage !== null ? <Loader2 className="size-4 animate-spin" /> : null}
            Analyze Resume
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Trash2 className="size-4" />
            Clear
          </button>
          {!canAnalyze && stage === null ? (
            <span className="text-xs text-muted-foreground">
              Add a valid PDF and a job description to enable analysis.
            </span>
          ) : null}
        </div>

        {stage !== null ? (
          <div className="mt-5 rounded-lg border border-border bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Loader2 className="size-4 animate-spin text-primary" />
              {STAGES[stage]}
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-200"
                style={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
              />
            </div>
          </div>
        ) : null}
      </section>

      {result ? (
        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight">Analysis results</h2>
            {saveNote ? <span className="text-xs font-semibold text-destructive">{saveNote}</span> : null}
          </div>
          <AnalysisResultView
            result={result}
            meta={resume ? { filename: resume.file.name, pageCount: resume.pageCount } : undefined}
          />
        </div>
      ) : null}
    </div>
  );
}