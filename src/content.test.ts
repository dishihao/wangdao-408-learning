import { it, expect } from "vitest";
import { courses, lessons, labs } from "./catalog";
import katex from "katex";
it("四科目录、引用和公式", () => {
  expect(courses.map((c) => c.chapters.length)).toEqual([8, 7, 5, 6]);
  for (const c of courses) {
    for (const l of c.lessons) {
      expect(c.chapters[l.chapter - 1].topics, l.id).toContain(l.title);
      expect(l.quiz.length).toBeGreaterThan(0);
      if (l.kind === "case") {
        expect(l.definition.length).toBeGreaterThan(16);
        expect(l.example.length).toBeGreaterThan(5);
        expect(l.solution[0].length).toBeGreaterThan(8);
        expect(l.quiz[0].options).toEqual(["正确", "错误"]);
        expect(l.id.startsWith(c.id + "-")).toBe(true);
        continue;
      }
      for (const key of [
        "definition",
        "goal",
        "intro",
        "before",
        "analogy",
        "steps",
        "derive",
        "example",
        "solution",
        "trap",
        "focus",
        "summary",
      ] as const)
        expect(l[key].length, l.id + key).toBeGreaterThan(0);
      for (const id of l.related)
        expect(
          lessons.some((x) => x.id === id),
          id,
        ).toBe(true);
      if (l.formula) katex.renderToString(l.formula, { throwOnError: true });
    }
  }
});
it("题干、编号、答案与干扰项", () => {
  const qs = lessons.flatMap((l) => l.quiz);
  for (const keys of [
    [...lessons, ...labs, ...qs].map((x) => x.id),
    qs.map((q) => q.stem.replace(/\s/g, "")),
  ])
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  for (const q of qs) {
    expect(q.options[q.answer], q.id).toBeTruthy();
    expect(new Set(q.options.map((x) => x.trim())).size).toBe(q.options.length);
    expect(q.reasons.length).toBe(q.options.length);
    expect(q.analysis.length).toBeGreaterThan(0);
  }
});
for (const lab of labs)
  it("实验 " + lab.id, () => {
    expect(lessons.some((l) => l.id === lab.lesson)).toBe(true);
    for (const input of [lab.initial, lab.random()]) {
      const fs = lab.run(input);
      expect(fs.length).toBeGreaterThan(0);
      for (const f of fs) {
        expect(lab.code[f.line], lab.id + " " + f.line).toBeTruthy();
        expect(f.text).toBeTruthy();
      }
    }
  });
import { written } from "./writtenBank";
import { bridges, dependencies } from "./graphData";
it("综合题与图谱均引用真实课程", () => {
  const ids = new Set(lessons.map((l) => l.id));
  expect(
    [
      ...dependencies.flat(),
      ...bridges.flatMap(([a, b]) => [a, b]),
      ...written.map((w) => w.lesson),
    ].filter((k) => !ids.has(k)),
  ).toEqual([]);
  expect(new Set(written.map((w) => w.id)).size).toBe(written.length);
});
it("详解课均可动手操作，实验参数与输出一致", () => {
  for (const l of lessons.filter((x) => x.kind !== "case"))
    expect(
      labs.some((x) => x.lesson === l.id),
      l.id,
    ).toBe(true);
  const run = (id: string, raw: string) =>
    labs.find((x) => x.id === id)!.run(raw);
  expect(
    run("os-path", "/study/os/notes .././../ds/tree").at(-1)?.vars?.路径,
  ).toBe("/study/ds/tree");
  expect(run("os-file-index", "1024 4 2050")[1].vars?.容量).toBe(262144);
  expect(run("os-trap", "1 1 0").map((x) => x.line)).toEqual([
    0, 1, 2, 3, 4, 5,
  ]);
  expect(run("ds-linear-access", "1 0")[2].active).toEqual([]);
});
