import { it, expect } from "vitest";
import { restore, initial, mastery, mergeLog, review } from "./data";
import type { Lesson } from "./model";
const a = {
  id: "1",
  lesson: "l",
  choice: 0,
  correct: true,
  time: 100,
  cause: "",
};
const l = {
  id: "l",
  quiz: [{ id: "1", answer: 0, options: ["a", "b"], difficulty: 2 }],
} as Lesson;
it("拒绝不兼容版本、篡改分数及未知课程", () => {
  expect(restore(initial, [])).toEqual(initial);
  for (const s of [
    { version: 2 },
    { log: [{ ...a, correct: false }] },
    { done: ["x"] },
  ])
    expect(() => restore({ ...initial, ...s }, [l])).toThrow();
});
it("更新错因不会重复计分", () =>
  expect(mergeLog([a], [{ ...a, cause: "粗心" }])).toHaveLength(1));
it("掌握度需要多次作答", () => {
  expect(mastery(initial, "l")).toBe(0);
  expect(mastery({ ...initial, done: ["l"], log: [a, a, a] }, "l")).toBe(100);
});
it("错题立即复习，答对后间隔一天", () => {
  expect(review({ ...initial, log: [a] }, l, 100)?.overdue).toBe(-1);
  expect(
    review({ ...initial, log: [{ ...a, correct: false }] }, l, 100)?.overdue,
  ).toBe(0);
});
