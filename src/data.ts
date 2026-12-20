import { z } from "zod";
import type { Lesson } from "./model";
const attempt = z.object({
  id: z.string(),
  lesson: z.string(),
  choice: z.number().int(),
  correct: z.boolean(),
  time: z.number().int().nonnegative().max(8640000000000000),
  cause: z.string(),
});
const draft = z.object({
  ids: z.array(z.string()).min(1).max(1000),
  answers: z.array(z.number().int()),
  index: z.number().int().nonnegative(),
  start: z.number().int().positive(),
  minutes: z.number().int().positive().max(1440),
});
export const schema = z.object({
  writing: z.record(z.string(), z.string()).default({}),
  draft: draft.nullable().default(null),
  version: z.literal(1),
  dark: z.boolean(),
  last: z.string(),
  done: z.array(z.string()),
  stars: z.array(z.string()),
  notes: z.record(z.string(), z.string()),
  log: z.array(attempt),
  days: z.record(
    z.string().regex(/^\d{4}-\d\d-\d\d$/),
    z.number().int().nonnegative(),
  ),
  date: z.union([z.literal(""), z.iso.date()]),
  minutes: z.number().int().min(10).max(720),
  target: z.number().int().min(1).max(150),
  level: z.enum(["零基础", "已入门", "强化"]),
});
export type State = z.infer<typeof schema>;
export type Patch = (value: Partial<State>) => void;
export const initial: State = {
  writing: {},
  draft: null,
  version: 1,
  dark: false,
  last: "",
  done: [],
  stars: [],
  notes: {},
  log: [],
  days: {},
  date: "",
  minutes: 60,
  target: 130,
  level: "零基础",
};
export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function mergeLog(log: State["log"], batch: State["log"]) {
  const m = new Map([...log, ...batch].map((a) => [a.id + "/" + a.time, a]));
  return [...m.values()].sort((a, b) => a.time - b.time);
}
export function mastery(s: State, id: string) {
  const a = s.log.filter((x) => x.lesson === id).slice(-5);
  return (
    (s.done.includes(id) ? 20 : 0) +
    Math.round((80 * a.filter((x) => x.correct).length) / Math.max(3, a.length))
  );
}
export function review(s: State, l: Lesson, now = Date.now()) {
  const attempts = s.log.filter((a) => a.lesson === l.id);
  const last = attempts.at(-1);
  if (!last) return null;
  let streak = 0;
  for (const x of attempts.reverse()) {
    if (!x.correct) break;
    streak++;
  }
  const wait = [0, 1, 3, 7, 14, 30][Math.min(streak, 5)];
  const overdue = (now - last.time) / 86400000 - wait;
  const misses = attempts.filter((x) => !x.correct).length;
  return {
    l,
    overdue,
    rank:
      overdue +
      (misses / attempts.length) * 3 +
      Math.min(5, misses) * 0.4 +
      Math.max(...l.quiz.map((q) => q.difficulty)) * 0.5,
  };
}
export function restore(input: unknown, lessons: Lesson[]) {
  const data = schema.parse(input);
  const valid = (id: string) => lessons.some((l) => l.id === id);
  if (
    [
      ...data.done,
      ...data.stars,
      ...Object.keys(data.notes),
      ...(data.last ? [data.last] : []),
    ].some((id) => !valid(id))
  )
    throw Error();
  for (const a of data.log) {
    const q = lessons
      .find((l) => l.id === a.lesson)
      ?.quiz.find((q) => q.id === a.id);
    if (
      !q ||
      a.choice < -1 ||
      a.choice >= q.options.length ||
      a.correct !== (a.choice === q.answer)
    )
      throw Error();
  }
  const d = data.draft;
  if (d) {
    if (
      d.ids.length !== d.answers.length ||
      d.index >= d.ids.length ||
      new Set(d.ids).size !== d.ids.length ||
      d.start > Date.now() + 60000
    )
      throw Error();
    const questions = lessons.flatMap((l) => l.quiz);
    for (const [i, id] of d.ids.entries()) {
      const q = questions.find((x) => x.id === id);
      if (!q || d.answers[i] < -1 || d.answers[i] >= q.options.length)
        throw Error();
    }
  }
  data.log = mergeLog([], data.log);
  return data;
}
