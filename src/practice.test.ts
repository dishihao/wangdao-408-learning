import { expect, it } from "vitest";
import { draw, grade, latest, type Item } from "./practiceCore";
const qs: Item[] = Array.from({ length: 15 }, (_, i) => ({
  id: "q" + i,
  lesson: "l" + i,
  chapter: 1,
  subject: i === 0 ? "os" : "ds",
  title: "线性表",
  unit: "线性表",
  stem: "题干",
  difficulty: 1,
  answer: 0,
  options: ["甲", "乙"],
  analysis: "解析",
  trap: "错因",
  review: "测试",
  reasons: ["对", "错"],
}));
it("不重复抽取，优先覆盖不同学科，不修改原题库", () => {
  expect(draw([], 5)).toEqual([]);
  expect(draw(qs, 0)).toEqual([]);
  for (let i = 0; i < 30; i++) {
    expect(new Set(draw(qs, 20).map((q) => q.id)).size).toBe(qs.length);
    expect(new Set(draw(qs, 2).map((q) => q.subject)).size).toBe(2);
  }
  expect(qs[0].id).toBe("q0");
});
it("判分区分第一选项、未作答与越界", () => {
  expect(grade(qs[0], 0, 1).correct).toBe(true);
  expect(grade(qs[0], 1, 1).correct).toBe(false);
  expect(grade(qs[0], -1, 1).cause).toBe("未作答");
  for (const bad of [2, 0.1, NaN, -2])
    expect(() => grade(qs[0], bad, 1)).toThrow();
});
it("错题以最后一次作答为准，兼容乱序导入与错因修正", () => {
  const old = grade(qs[0], 1, 1),
    fixed = grade(qs[0], 0, 3);
  expect(latest([fixed, old]).get(old.id)).toBe(fixed);
  expect(latest([old, { ...old, cause: "粗心" }]).get(old.id)?.cause).toBe(
    "粗心",
  );
});
