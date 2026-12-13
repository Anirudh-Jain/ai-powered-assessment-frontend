import type { QuestionType } from "./types";

// Questions with several correct options keep the chosen ones as a JSON list in
// the same text field that holds a single answer. The API uses the same format.

export function parseSelection(value: string | null): string[] {
  if (!value) return [];
  try {
    const options: unknown = JSON.parse(value);
    return Array.isArray(options) ? options.map(String) : [];
  } catch {
    return [];
  }
}

/** Empty when nothing is chosen, so it counts as unanswered. */
export function formatSelection(options: string[]) {
  return options.length > 0 ? JSON.stringify(options) : "";
}

/** An answer as readable text, with one option per line if there are several. */
export function readableAnswer(type: QuestionType, value: string | null) {
  return type === "multiple_select"
    ? parseSelection(value).join("\n")
    : (value ?? "");
}
