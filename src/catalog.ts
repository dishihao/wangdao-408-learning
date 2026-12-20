import { cases } from "./cases";
import { newLabs } from "./caseLabs";
import { linear, osLabs } from "./extraLabs";
import * as osPlus from "./osPlus";
import * as netPlus from "./netPlus";
import * as coPlus from "./coPlus";
import * as searchTrees from "./searchTrees";
import * as moreGraphs from "./moreGraphs";
import * as basics from "./basics";
import { course as ds } from "./ds";
import { course as co } from "./co";
import { course as os } from "./os";
import { course as net } from "./net";
import type { Course, Lesson, Lab } from "./model";
type Extra = { lessons: Lesson[]; labs: Lab[] };
function extend(c: Course, ...modules: Extra[]): Course {
  const lessons = [...c.lessons, ...modules.flatMap((x) => x.lessons)];
  const labs = [...c.labs, ...modules.flatMap((x) => x.labs)];
  for (const [j, chapter] of c.chapters.entries()) {
    for (const title of chapter.topics) {
      const row = cases[title];
      if (!row) continue;
      const [id, definition, example, solution, statement, truth, reason] = row;
      const answer = truth === "对" ? 0 : 1;
      lessons.push({
        id,
        title,
        kind: "case",
        chapter: j + 1,
        definition,
        example,
        goal: example,
        solution: [solution],
        trap: definition,
        related: [],
        quiz: [
          {
            id: id + "-judge",
            difficulty: 1,
            stem: statement,
            answer,
            options: ["正确", "错误"],
            analysis: reason,
            reasons: ["正确", "错误"].map(
              (v, i) =>
                v + (i === answer ? "，判断成立。" : "，判断不成立。") + reason,
            ),
          },
        ],
      });
    }
  }
  labs.push(...newLabs.filter((l) => l.lesson.startsWith(c.id + "-")));
  const index = (l: Lesson) =>
    c.chapters[l.chapter - 1].topics.indexOf(l.title);
  lessons.sort((a, b) => a.chapter - b.chapter || index(a) - index(b));
  for (const [i, l] of lessons.entries())
    if (l.kind === "case") {
      l.related = [lessons[i - 1], lessons[i + 1]]
        .filter((x) => x?.chapter === l.chapter)
        .map((x) => x.id);
    }
  return { ...c, lessons, labs };
}
export const courses = [
  extend(ds, { lessons: [], labs: [linear] }, basics, moreGraphs, searchTrees),
  extend(co, coPlus),
  extend(os, osPlus, { lessons: [], labs: osLabs }),
  extend(net, netPlus),
];
export const lessons = courses.flatMap((c) => c.lessons),
  labs = courses.flatMap((c) => c.labs);
export const getLesson = (id: string) => lessons.find((l) => l.id === id);
export const courseOf = (id: string) =>
  courses.find((c) => c.lessons.some((l) => l.id === id))!;
export { subjects } from "./practiceCore";
