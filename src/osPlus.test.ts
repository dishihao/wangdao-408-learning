import { it, expect } from "vitest";
import { labs, lessons } from "./osPlus";
const run = (id: string, s: string) =>
  labs.find((x) => x.lesson === "os-plus-" + id)!.run(s);
it("覆盖六课与输入校验", () => {
  for (const l of labs) {
    expect(lessons.some((x) => x.id === l.lesson)).toBe(true);
    expect(l.run(l.initial).length).toBeGreaterThan(0);
    expect(l.run(l.random()).length).toBeGreaterThan(0);
    expect(() => l.run("")).toThrow();
  }
});
it("读空与关闭", () => {
  expect(run("ipc", "a!??").map((x) => x.line)).toEqual([1, 2, 3, 4]);
  expect(run("ipc", "?!").at(-1)?.text).toContain("返回 0");
});
it("许可与互斥", () => {
  for (const x of run("buffer", "2 PPPCCPCC"))
    expect(Number(x.vars!.empty) + Number(x.vars!.full)).toBe(2);
  for (const x of run("rw", "RWRrrw"))
    expect(Number(x.vars!.读者) * Number(x.vars!.写者)).toBe(0);
});
it("资源顺序破环", () => {
  for (let n = 3; n <= 9; n++) {
    expect(run("table", String(n)).at(-1)?.line).toBe(3);
    expect(run("prevent", String(n)).at(-1)?.vars!.完成).toBe(n);
  }
});
it("检测多实例环", () => {
  const s = "0 0;1 0 0 1;0 1 1 0";
  expect(run("detect", s).at(-1)?.text).toContain("P1、P2");
  expect(run("detect", s + ";1 0 0 0").at(-1)?.vars!.Work).toBe("2,1");
});
