import { buttonFocus } from "./ui";

export type QuestionState = {
  id: string;
  answered: boolean;
  flagged: boolean;
};

/** Numbered links to every question, showing what is answered or flagged. */
export function QuestionMap({
  questions,
  className = "",
}: {
  questions: QuestionState[];
  className?: string;
}) {
  return (
    <nav aria-label="Questions" className={className}>
      <ol className="flex flex-wrap gap-2">
        {questions.map(({ id, answered, flagged }, index) => (
          <li key={id}>
            <a
              href={`#question-${index + 1}`}
              aria-label={`Question ${index + 1}, ${answered ? "answered" : "not answered"}${flagged ? ", flagged" : ""}`}
              className={`relative flex size-9 items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition hover:border-brand-line ${buttonFocus} ${
                answered
                  ? "border-brand-line bg-brand-soft text-brand"
                  : "border-line-strong text-muted"
              }`}
            >
              {index + 1}
              {flagged && (
                <span
                  aria-hidden
                  className="absolute -top-1.5 -right-1 text-xs text-warning"
                >
                  ⚑
                </span>
              )}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
