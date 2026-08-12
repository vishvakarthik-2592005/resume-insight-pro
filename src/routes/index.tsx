import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BarChart3, FileText, ListChecks, Search, Sparkles, Upload } from "lucide-react";
import { listAnalyses } from "@/lib/analysis-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Resume Analyzer — Match your resume to any job" },
      {
        name: "description",
        content:
          "Upload your resume PDF, paste a job description, and get a transparent match score with missing skills, keyword gaps and practical improvement suggestions.",
      },
      { property: "og:title", content: "Smart Resume Analyzer — Match your resume to any job" },
      {
        property: "og:description",
        content: "Transparent, rule-based resume screening: match score, skill gaps and improvement suggestions.",
      },
    ],
  }),
  component: DashboardPage,
});

const STEPS = [
  { icon: Upload, title: "Upload your resume", text: "A text-based PDF up to 5 MB. Text is extracted in your browser." },
  { icon: FileText, title: "Paste the job description", text: "Any posting you are applying to, pasted as plain text." },
  { icon: Search, title: "Compare", text: "Skills, keywords, section structure and project relevance are measured." },
  { icon: BarChart3, title: "Read the report", text: "A weighted score plus a list of concrete fixes for that job." },
];

function DashboardPage() {
  const { data: analyses, isLoading } = useQuery({ queryKey: ["analyses"], queryFn: listAnalyses });

  const total = analyses?.length ?? 0;
  const best = total > 0 ? Math.max(...analyses!.map((a) => a.overall_score)) : null;
  const average = total > 0 ? Math.round(analyses!.reduce((s, a) => s + a.overall_score, 0) / total) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" />
          Rule-based analysis — no black box
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">Smart Resume Analyzer</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Analyze your resume against a job description and discover where you can improve.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary/90"
          >
            Analyze a resume
            <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/history"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            View history
          </Link>
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Analyses run", value: total === 0 ? "—" : String(total) },
          { label: "Best score", value: best === null ? "—" : `${best}%` },
          { label: "Average score", value: average === null ? "—" : `${average}%` },
        ].map((stat) => (
          <div key={stat.label} className="card-surface p-5">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{isLoading ? "…" : stat.value}</p>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">How it works</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div key={step.title} className="card-surface p-5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <step.icon className="size-4.5" />
              </span>
              <p className="mt-3 text-sm font-semibold">
                {index + 1}. {step.title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-surface mt-12 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <ListChecks className="size-5 text-primary" />
          How the score is calculated
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          The overall score is a weighted average of four measurable components. The same resume and job description
          always produce the same score.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { weight: "40%", title: "Skills match", text: "Job skills detected in the resume ÷ job skills detected overall." },
            { weight: "25%", title: "Keyword match", text: "Top job keywords found in the resume, weighted by frequency." },
            { weight: "20%", title: "Experience relevance", text: "Vocabulary overlap between your projects/experience and the posting." },
            { weight: "15%", title: "Section completeness", text: "Standard resume sections present, required ones counting double." },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-2xl font-semibold text-primary">{item.weight}</p>
              <p className="mt-1 text-sm font-medium">{item.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
