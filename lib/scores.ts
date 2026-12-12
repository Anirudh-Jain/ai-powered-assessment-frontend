import type { SubmissionSummary } from "./types";

/** Scores of finished submissions, as percentages of the total marks. */
export function scorePercentages(submissions: SubmissionSummary[]) {
  // Multiplying first keeps whole percentages exact, such as 29 out of 100.
  return submissions.flatMap(({ final_score, total_marks }) =>
    final_score === null ? [] : [(final_score * 100) / total_marks],
  );
}

/** The rounded mean, or null when there is nothing to average. */
export function average(values: number[]) {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value) / values.length);
}
