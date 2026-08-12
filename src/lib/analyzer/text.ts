/**
 * Small, dependency-free text utilities used by the analyzer.
 * Everything here is deterministic: same input -> same output.
 */

/** Words that carry no signal when comparing a resume to a job description. */
export const STOP_WORDS = new Set([
  "a","about","above","after","again","against","all","also","am","an","and","any","are","as","at",
  "be","because","been","before","being","below","between","both","but","by","can","did","do","does",
  "doing","don","down","during","each","few","for","from","further","had","has","have","having","he",
  "her","here","hers","herself","him","himself","his","how","i","if","in","into","is","it","its",
  "itself","just","me","more","most","my","myself","no","nor","not","now","of","off","on","once",
  "only","or","other","our","ours","ourselves","out","over","own","s","same","she","should","so",
  "some","such","t","than","that","the","their","theirs","them","themselves","then","there","these",
  "they","this","those","through","to","too","under","until","up","very","was","we","were","what",
  "when","where","which","while","who","whom","why","will","with","you","your","yours","yourself",
  "yourselves","etc","via","per","able","across","within","using","use","used","work","working",
  "role","job","team","teams","company","candidate","candidates","applicant","looking","join",
  "years","year","plus","strong","good","great","excellent","ability","required","requirements",
  "responsibilities","preferred","must","new","well","help","ensure","support","one","two","three",
  "including","include","includes","knowledge","experience","skills","skill","understanding",
  "familiar","familiarity","hands","basic","various","related","field","similar","etc.","day",
]);

/**
 * Lower-cases the text and replaces every character that is not a letter,
 * digit, '+', '#', '.', '/' or '-' with a space. Keeping '+' and '#' means
 * "c++" and "c#" survive; padding with spaces makes whole-phrase matching easy.
 */
export function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9+#./-]+/g, " ").replace(/\s+/g, " ").trim()} `;
}

/** Splits normalized text into clean word tokens. */
export function tokenize(text: string): string[] {
  return normalize(text)
    .split(" ")
    .map((token) => token.replace(/^[.\-/]+|[.\-/]+$/g, ""))
    .filter((token) => token.length > 1 && !/^\d+$/.test(token));
}

/** Counts how many words the raw extracted text contains. */
export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * Whole-phrase search inside normalized text.
 * `phrase` is expected to be lower-case (as stored in the skill dictionary).
 */
export function containsPhrase(normalizedText: string, phrase: string): boolean {
  const target = phrase.toLowerCase().trim();
  if (!target) return false;
  return normalizedText.includes(` ${target} `);
}

/** Very small stemmer so "developing" and "developer" collapse to "develop". */
export function stem(word: string): string {
  for (const suffix of ["ing", "ers", "er", "ies", "es", "s", "ed"]) {
    if (word.length > suffix.length + 3 && word.endsWith(suffix)) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}
