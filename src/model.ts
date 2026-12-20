export type Subject = "ds" | "co" | "os" | "net";
export interface Chapter {
  title: string;
  topics: string[];
} // all planned topic names, include exact lesson titles
export interface FullLesson {
  kind?: "full";
  id: string;
  title: string;
  chapter: number; // 1-based, id prefixed ds- etc
  goal: string;
  before: string;
  intro: string;
  analogy: string;
  definition: string;
  steps: string[];
  formula?: string; // raw LaTeX without delimiters. All other fields plain text
  derive: string;
  example: string;
  solution: string[];
  trap: string;
  focus: string;
  summary: string;
  related: string[]; // ids of existing lessons in same course
  quiz: Quiz[];
}
export type CaseLesson = Pick<
  FullLesson,
  | "formula"
  | "id"
  | "title"
  | "chapter"
  | "goal"
  | "definition"
  | "example"
  | "solution"
  | "trap"
  | "related"
  | "quiz"
> & { kind: "case" };
export type Lesson = FullLesson | CaseLesson;
export interface Quiz {
  id: string;
  difficulty: 1 | 2 | 3;
  stem: string;
  options: string[];
  answer: number; // 0-based
  analysis: string;
  reasons: string[]; // one per option
}
export interface Lab {
  id: string;
  lesson: string;
  title: string;
  hint: string;
  initial: string;
  random: () => string;
  code: string[];
  complexity: string;
  run: (input: string) => Frame[]; // reject unsafe or huge input via throw new Error, keep <1000 frames
}
export interface Frame {
  text: string;
  line: number; // 0-based
  cells: (string | number)[]; // horizontal row rendered with wrapping
  active?: number[]; // highlighted indices 0-based
  vars?: Record<string, string | number>;
  comparisons?: number;
  moves?: number;
}
export interface Course {
  id: Subject;
  chapters: Chapter[];
  lessons: Lesson[];
  labs: Lab[];
}
// export const course:Course=... from each module
