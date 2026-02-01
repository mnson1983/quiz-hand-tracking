
export interface QuizMeta {
  subject: string;
  grade: string;
  skill: string;
}

export interface Question {
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  answer: string;
}

export interface QuizData {
  meta: QuizMeta;
  questions: Question[];
}
