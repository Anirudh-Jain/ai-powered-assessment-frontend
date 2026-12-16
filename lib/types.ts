// Mirrors the response schemas in the backend's src/schemas.

export type Role = "student" | "teacher";

export type User = {
  id: string;
  email: string;
  full_name: string;
  role: Role;
};

export type AuthResponse = { access_token: string; user: User };
export type DemoSession = Record<Role, AuthResponse>;

export type SubmissionStatus =
  "in_progress" | "grading" | "graded" | "grading_failed";

export type Exam = {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  pass_percentage: number;
  is_published: boolean;
  record_activity: boolean;
  block_paste: boolean;
  full_screen: boolean;
  created_at: string;
  teacher_name: string;
  question_count: number;
  total_marks: number;
  submission_count: number | null;
  submission_id: string | null;
  submission_status: SubmissionStatus | null;
};

export const QUESTION_TYPES = {
  multiple_choice: "Multiple choice",
  multiple_select: "Multiple choice (several correct)",
  true_false: "True or false",
  short_answer: "Short answer",
  essay: "Essay",
} as const;

export type QuestionType = keyof typeof QUESTION_TYPES;

/** The passage a question was written from. */
export type Citation = {
  title: string;
  location: string | null;
  url: string | null;
  text: string;
};

export type Question = {
  id: string;
  question_text: string;
  question_type: QuestionType;
  options: string[] | null;
  correct_answer: string | null;
  marks: number;
  citation: Citation | null;
};

export type QuestionStats = {
  question_id: string;
  question_text: string;
  question_type: QuestionType;
  marks: number;
  average_marks: number;
};

export type SubmissionSummary = {
  id: string;
  exam_id: string;
  exam_title: string;
  student_name: string;
  student_email: string;
  status: SubmissionStatus;
  started_at: string;
  submitted_at: string | null;
  final_score: number | null;
  total_marks: number;
  pass_percentage: number;
  passed: boolean | null;
};

export type SubmissionItem = {
  question_id: string;
  question_text: string;
  question_type: QuestionType;
  options: string[] | null;
  marks: number;
  answer: string;
  correct_answer: string | null;
  marks_obtained: number | null;
  feedback: string | null;
};

type Activity = {
  kind: "away" | "paste" | "full_screen_exit" | "no_full_screen";
  /** Seconds away or out of full screen, or characters pasted. */
  amount: number;
  question_id: string | null;
};
export type ActivityReport = Activity & { id: string };
export type ActivityEvent = Activity & { recorded_at: string };

export type Submission = SubmissionSummary & {
  seconds_remaining: number | null;
  record_activity: boolean;
  block_paste: boolean;
  full_screen: boolean;
  /** Creators only, and only if the assessment records anything. */
  activity: ActivityEvent[] | null;
  items: SubmissionItem[];
};

export type Answer = { question_id: string; answer: string };

export const SOURCE_KINDS = {
  file: "File",
  link: "Web page",
  text: "Text",
} as const;

export type SourceKind = keyof typeof SOURCE_KINDS;

export type Source = {
  id: string;
  title: string;
  kind: SourceKind;
  url: string | null;
  added_at: string;
  passage_count: number;
};

export type SourceDetail = Source & {
  passages: { location: string | null; text: string }[];
};

/** Returned by Server Actions: expected failures are values, not exceptions. */
export type ActionState = { error?: string; success?: string };
