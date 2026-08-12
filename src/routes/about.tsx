import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Database, Layers, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Smart Resume Analyzer" },
      {
        name: "description",
        content:
          "How Smart Resume Analyzer works: PDF text extraction, a skill dictionary, keyword frequency analysis and a transparent weighted score.",
      },
      { property: "og:title", content: "About — Smart Resume Analyzer" },
      {
        property: "og:description",
        content: "The methods behind the match score: skill dictionary, keyword frequency, section detection.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">About this project</h1>
      <p className="mt-3 text-muted-foreground">
        Smart Resume Analyzer compares a resume against a specific job description and explains, in plain terms, where
        the resume falls short. It uses transparent text-processing rules — no external AI service, no hidden model,
        no random numbers.
      </p>

      <section className="card-surface mt-8 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Layers className="size-4.5 text-primary" />
          The analysis pipeline
        </h2>
        <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">1. PDF text extraction.</span> The PDF is read in your
            browser with pdf.js. Text items are grouped by their vertical position so headings and lines survive.
          </li>
          <li>
            <span className="font-medium text-foreground">2. Skill extraction.</span> A dictionary of ~80 skills, each
            with alias spellings, is searched as whole phrases in both the resume and the job description.
          </li>
          <li>
            <span className="font-medium text-foreground">3. Keyword analysis.</span> The job description is tokenized,
            stop words are removed and the 20 most frequent remaining words become the keyword set.
          </li>
          <li>
            <span className="font-medium text-foreground">4. Section detection.</span> Standard headings (Education,
            Skills, Projects, …) are searched for; contact info also counts when an email or phone number is found.
          </li>
          <li>
            <span className="font-medium text-foreground">5. Scoring.</span> Four component scores are combined with
            fixed weights into the overall match score.
          </li>
          <li>
            <span className="font-medium text-foreground">6. Suggestions.</span> Rules fire only on measured gaps, so
            every recommendation points to a real finding.
          </li>
        </ol>
      </section>

      <section className="card-surface mt-6 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <BookOpen className="size-4.5 text-primary" />
          Scoring formula
        </h2>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 text-xs leading-relaxed">
{`Overall = 0.40 × Skills match
        + 0.25 × Keyword match
        + 0.20 × Experience / project relevance
        + 0.15 × Section completeness

Skills match      = job skills found in resume ÷ job skills detected
Keyword match     = Σ frequency of matched keywords ÷ Σ frequency of all keywords
Relevance         = (job vocabulary found in your experience/projects text
                     ÷ job vocabulary) × 2.8, capped at 100
Completeness      = weighted sections present ÷ total (required sections count double)`}
        </pre>
      </section>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Database className="size-4.5 text-primary" />
            What gets stored
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Only the analysis summary is saved: filename, detected job title, the five scores, matched and missing
            skills, keywords, sections and suggestions. The PDF file and the full resume text are never uploaded or
            stored — extraction happens entirely in your browser.
          </p>
        </section>

        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShieldCheck className="size-4.5 text-primary" />
            Limitations
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>· Scanned/image-only PDFs cannot be read (no OCR).</li>
            <li>· Skills outside the dictionary are not detected.</li>
            <li>· Keyword matching is word-level, so synonyms are missed.</li>
            <li>· The score is guidance, not a hiring decision.</li>
          </ul>
        </section>
      </div>

      <div className="mt-8">
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Try it now
        </Link>
      </div>
    </div>
  );
}
