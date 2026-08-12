/**
 * Client-side PDF text extraction using pdf.js.
 * The library is imported dynamically so it never runs during SSR.
 */

export const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ExtractedPdf {
  text: string;
  pageCount: number;
}

export class PdfError extends Error {}

export function validatePdfFile(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "That file is not a PDF. Please upload your resume as a .pdf file.";
  if (file.size === 0) return "That file is empty. Please choose a different PDF.";
  if (file.size > MAX_FILE_BYTES) return "That PDF is larger than 5 MB. Please upload a smaller file.";
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function extractPdfText(file: File): Promise<ExtractedPdf> {
  const pdfjs = await import("pdfjs-dist");
  // pdf.js needs a worker; bundle it with Vite instead of loading from a CDN.
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new PdfError("The file could not be read. Please try selecting it again.");
  }

  let doc: Awaited<ReturnType<typeof pdfjs.getDocument>["promise"]>;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  } catch {
    throw new PdfError("This PDF could not be opened. It may be corrupted or password protected.");
  }

  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();

    // Rebuild lines using each item's vertical position so headings survive.
    const lines = new Map<number, { x: number; str: string }[]>();
    for (const item of content.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5]);
      const bucket = lines.get(y) ?? [];
      bucket.push({ x: item.transform[4], str: item.str });
      lines.set(y, bucket);
    }

    const pageText = [...lines.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, parts]) =>
        parts
          .sort((a, b) => a.x - b.x)
          .map((p) => p.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean)
      .join("\n");

    pages.push(pageText);
  }

  const text = pages.join("\n\n").trim();
  if (text.length < 40) {
    throw new PdfError(
      "No readable text was found in this PDF. It looks like a scanned image — please upload a text-based PDF.",
    );
  }

  return { text, pageCount: doc.numPages };
}
