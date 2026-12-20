import { expect, it } from "vitest";
import { courses, labs, lessons } from "./catalog";
import { cases } from "./cases";
it("保留详解课并逐章覆盖主题，不将短课计作详解课", () => {
  expect(lessons.filter((x) => x.kind !== "case")).toHaveLength(80);
  expect(Object.keys(cases)).toHaveLength(177);
  expect(lessons.filter((x) => x.kind === "case")).toHaveLength(177);
  expect(labs).toHaveLength(108);
  for (const c of courses)
    c.chapters.forEach((ch, i) =>
      expect(
        c.lessons.filter((l) => l.chapter === i + 1).map((l) => l.title),
      ).toEqual(ch.topics),
    );
  for (const row of Object.values(cases))
    expect(["对", "错"]).toContain(row[5]);
});
const run = (id: string, raw: string) =>
  labs.find((l) => l.id === id)!.run(raw);
for (const n of [41, 43, 44])
  it("穷举三值数组验证排序 " + n, () => {
    const name = "lab-sort-" + n;
    for (let i = 0; i < 729; i++) {
      const a = Array.from(
        { length: 6 },
        (_, j) => (Math.floor(i / 3 ** j) % 3) - 1,
      );
      const frames = run(name, a.join(" "));
      expect(frames[0].cells).toEqual(a);
      expect(frames.at(-1)?.cells).toEqual([...a].sort((x, y) => x - y));
    }
    expect(() => run(name, "3.5 1")).toThrow();
    expect(() => run(name, "1 ".repeat(17))).toThrow();
  });
it("缓存淘汰、工作集边界和交换机转发", () => {
  expect(run("lab-writeback", "-1 2 1 3 4").at(-1)?.vars).toEqual({
    命中: 1,
    写回: 1,
  });
  expect(run("lab-working-set", "3 1 2 1 3 1").at(-1)?.cells).toEqual([1, 3]);
  expect(run("lab-learn", "1AB 3BA").at(-1)?.text).toBe("单播到端口 1");
  expect(run("lab-learn", "1AB 1BA").at(-1)?.text).toContain("过滤");
  for (const [name, input] of [
    ["lab-learn", "0ZZ"],
    ["lab-working-set", "0 1"],
    ["lab-writeback", "0"],
  ])
    expect(() => run(name, input)).toThrow();
});
