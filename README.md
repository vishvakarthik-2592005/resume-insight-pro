# Smart Resume Analyzer

🚀 **Live Demo:** [https://resume-insight-pro-tpqv-6u83bz91x-vishva-karthik.vercel.app/](https://www.google.com/search?q=https://resume-insight-pro-tpqv-6u83bz91x-vishva-karthik.vercel.app/)

Analyze a resume against a specific job description and find out exactly where it falls short — match score, missing skills, keyword gaps, missing sections and concrete fixes.

---

## Overview

Freshers usually send the same resume to every company. Recruiters and screening tools, however, compare a resume against one specific job description. This app does that comparison locally and transparently: it extracts text from your resume PDF, compares it with the job description you paste, and produces an explainable score plus a list of improvements.

There is no AI black box. Every number comes from measurable text rules, and the same resume + job description always produces the same score.

---

## Features

* Drag-and-drop resume PDF upload with format, size ($5\text{ MB}$) and empty/scanned-file validation
* In-browser PDF text extraction (`pdf.js`) with page count, word count and a collapsible "View extracted text" panel
* Skill detection from a dictionary of $\approx 80$ skills with alias spellings, expandable in a single file
* Keyword extraction from the job description using stop-word removal + term frequency
* Resume section detection: Contact, Summary, Skills, Education, Experience, Projects, Certifications, Languages
* Weighted, documented match score with four component scores
* Rule-based suggestions triggered only by measured gaps
* Analysis history stored in the database, with view and delete
* Staged loading feedback, friendly error messages, responsive layout

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **UI** | React 19, TanStack Router (file-based routes), Tailwind CSS v4 design tokens |
| **PDF parsing** | `pdf.js` (`pdfjs-dist`), runs in the browser |
| **Analysis engine** | Plain TypeScript modules (no external API) |
| **Data** | PostgreSQL via `@supabase/supabase-js` |
| **Server runtime** | TanStack Start on Vite |

---

## Architecture

```text
Browser
  ├── /         Dashboard  (stats from saved analyses, scoring explanation)
  ├── /analyze    Upload PDF + paste JD -> results dashboard
  ├── /history     Saved analyses (view / delete)
  └── /about       Method, formula, limitations

src/lib/pdf.ts                      PDF validation + text extraction (pdf.js)
src/lib/analyzer/
  skills.ts                         Skill dictionary (edit this to add skills)
  text.ts                           Normalization, tokenizer, stop words, stemmer
  skill-extractor.ts              Skill detection + resume/JD comparison
  keyword-analyzer.ts              Keyword frequency + job-title detection
  sections.ts                       Resume section detection
  scoring.ts                        Component scores + weighted overall score
  suggestions.ts                    Rule-based recommendations
  index.ts                          analyzeResume() pipeline
src/lib/analysis-store.ts         All database reads/writes (kept out of the UI)
src/components/                    Navigation and the results dashboard

```

---

## How It Works

```text
PDF -> text extraction -> skill extraction -> job-description keyword analysis
    -> section detection -> weighted scoring -> recommendations -> saved history

```

---

## Scoring Algorithm

$$Overall = 0.40 \times \text{Skills match} + 0.25 \times \text{Keyword match} + 0.20 \times \text{Experience relevance} + 0.15 \times \text{Section completeness}$$

* **Skills match:** Job skills detected in the resume $\div$ job skills detected in the posting.
* **Keyword match:** The $20$ most frequent non-stop-words of the posting are checked against the resume; each keyword is weighted by how often the posting repeats it.
* **Experience relevance:** Vocabulary overlap between the Experience / Projects part of the resume and the job description, scaled by $2.8$ and capped at $100$ ($\approx 35\%$ overlap already counts as excellent).
* **Section completeness:** Standard sections present $\div$ total, with required sections (Contact, Skills, Education, Projects) counting double.

All four components are integers between $0$ and $100$; nothing is randomised.

---

## Data Stored

Only the analysis summary is saved: filename, detected job title, the five scores, matched/missing skills, keywords, sections, suggestions, word count and page count. The PDF file and the full resume text never leave your browser. Rows are tagged with a per-browser id so History shows only your own runs.

---

## Running Locally

```bash
npm install    # or: bun install
npm run dev    # or: bun run dev

```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Important Files

| File | Purpose |
| --- | --- |
| `src/lib/analyzer/skills.ts` | The skill dictionary — add a skill and the whole app picks it up |
| `src/lib/analyzer/scoring.ts` | The scoring weights and every component formula |
| `src/lib/analyzer/suggestions.ts` | The recommendation rules |
| `src/lib/pdf.ts` | Upload validation and PDF text extraction |
| `src/lib/analysis-store.ts` | Database layer for saving/listing/deleting analyses |
| `src/routes/analyze.tsx` | Upload UI, loading stages, error handling |
| `src/components/analysis-result-view.tsx` | The results dashboard |

---

## Limitations

* Scanned / image-only PDFs cannot be read (no OCR).
* Skills outside the dictionary are not detected.
* Keyword matching is word-level, so synonyms are missed.
* The score is guidance, not a hiring decision.

---

## Future Improvements

* Better NLP: TF-IDF weighting, bigram phrases, synonym lists
* Optional accounts so history follows you across devices
* Compare two resume versions side by side against the same job
* Export the report as a PDF
* OCR fallback for scanned resumes
* Bulk mode: one resume against several job descriptions
