import type { Course, Quiz, Subject } from "./model";

export type Attempt = {
  id: string;
  lesson: string;
  choice: number;
  correct: boolean;
  time: number;
  cause: string;
};
export type Item = Quiz & {
  lesson: string;
  title: string;
  chapter: number;
  unit: string;
  subject: Subject;
  trap: string;
  review: string;
};
export const subjects = {
  ds: "数据结构",
  co: "计算机组成原理",
  os: "操作系统",
  net: "计算机网络",
};
export function bank(courses: Course[]): Item[] {
  return courses.flatMap((c) =>
    c.lessons.flatMap((l) =>
      l.quiz.map((q) => ({
        ...q,
        lesson: l.id,
        title: l.title,
        chapter: l.chapter,
        unit: c.chapters[l.chapter - 1].title,
        subject: c.id,
        trap: l.trap,
        review: "待知识审查",
      })),
    ),
  );
}
export function latest(log: Attempt[]) {
  const map = new Map<string, Attempt>();
  for (const a of log) {
    if ((map.get(a.id)?.time ?? -1) <= a.time) map.set(a.id, a);
  }
  return map;
}
function shuffle<T>(input: T[]) {
  const output = input.slice();
  for (let i = output.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [output[i], output[j]] = [output[j], output[i]];
  }
  return output;
}
// Sample each selected subject once per round while there are remaining items.
export function draw(items: Item[], limit: number) {
  const groups = shuffle([...new Set(items.map((x) => x.subject))]).map((s) =>
    shuffle(items.filter((x) => x.subject === s)),
  );
  const paper: Item[] = [];
  while (paper.length < Math.min(limit, items.length)) {
    for (const g of groups) {
      const item = g.pop();
      if (item) paper.push(item);
      if (paper.length >= limit) break;
    }
  }
  return paper;
}
export function grade(item: Item, choice: number, time: number): Attempt {
  if (!Number.isInteger(choice) || choice < -1 || choice >= item.options.length)
    throw new RangeError("无效选项");
  const correct = choice === item.answer;
  return {
    id: item.id,
    lesson: item.lesson,
    choice,
    correct,
    time,
    cause: correct ? "" : choice === -1 ? "未作答" : "待归类",
  };
}
