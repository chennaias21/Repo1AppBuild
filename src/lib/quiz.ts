export type QuestionType = "mcq" | "truefalse" | "formula" | "scenario" | "decision";

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correct?: number | boolean;
  /** For "formula" questions: the shuffled pieces the learner assembles (correct ones plus a few plausible wrong ones). */
  tokens?: string[];
  accept?: string[];
  explanation: string;
}

/** Case, spaces and a leading "=" are ignored so equivalent formulas match. */
export function normaliseFormula(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase().replace(/^=/, "");
}

/**
 * Formulas are matched as text and never evaluated. That keeps quiz scoring
 * safe and predictable, and the explanation is shown whether or not it matched.
 */
export function isCorrect(q: QuizQuestion, answer: string | number | boolean | null): boolean {
  if (answer === null || answer === "") return false;
  if (q.type === "formula") {
    const given = normaliseFormula(String(answer));
    return (q.accept ?? []).some((a) => normaliseFormula(a) === given);
  }
  return answer === q.correct;
}

type Shown = Pick<QuizQuestion, "type" | "options">;

/** What the learner picked, in words, for the results review. */
export function answerLabel(q: Shown, answer: string | number | boolean | null | undefined): string {
  if (answer === null || answer === undefined || answer === "") return "No answer given";
  if (q.type === "formula") return String(answer);
  if (q.type === "truefalse") return answer === true ? "True" : "False";
  return typeof answer === "number" ? (q.options?.[answer] ?? "No answer given") : "No answer given";
}

/** The right answer, in words. Only used where the answer is already allowed to be shown. */
export function correctLabel(q: QuizQuestion): string {
  if (q.type === "formula") return q.accept?.[0] ?? "";
  if (q.type === "truefalse") return q.correct ? "True" : "False";
  return typeof q.correct === "number" ? (q.options?.[q.correct] ?? "") : "";
}

/** Formulas, number formats and similar are shown in a code font. */
export function looksLikeCode(text: string): boolean {
  return /^[=#"\[]/.test(text);
}
