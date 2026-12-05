/** A Question as the Quiz island receives it (serialisable, built from a Question Pool). */
export interface QuizOption {
  text: string;
  correct: boolean;
  pinnedLast: boolean;
}

export interface QuizQuestion {
  /** Stable id, e.g. `docker/why-containers#3`. */
  id: string;
  prompt: string;
  options: QuizOption[];
  explanation: string;
}
