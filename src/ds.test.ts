import { it, expect } from "vitest";
import { course } from "./ds";
function run(key: string, input: string) {
  return course.labs
    .find((l) => l.id === "ds-lab-" + key)!
    .run(input)
    .at(-1)!;
}
it("检查每个实验的样例、随机输入、索引和异常输入", () => {
  for (const l of course.labs) {
    for (const s of [l.initial, l.random()]) {
      const frames = l.run(s);
      expect(frames.length).toBeGreaterThan(0);
      expect(frames.length).toBeLessThan(1000);
      for (const f of frames) {
        expect(l.code[f.line]).toBeTruthy();
        expect(
          f.active?.every((k) => k >= 0 && k < f.cells.length) ?? true,
        ).toBe(true);
      }
    }
    expect(() => l.run("!".repeat(1000))).toThrow();
  }
});
it("排序与查找对照原生结果", () => {
  for (let i = 0; i < 50; i++) {
    const a = Array.from(
      { length: (i % 16) + 1 },
      () => Math.floor(Math.random() * 10) - 5,
    );
    const sorted = [...a].sort((x, y) => x - y);
    for (const id of ["insertion", "bubble", "selection"])
      expect(run(id, a.join(" ")).cells).toEqual(sorted);
    for (const id of ["linear", "binary"]) {
      const k = Number(run(id, "0 " + sorted.join(" ")).vars?.结果);
      if (sorted.includes(0)) expect(sorted[k]).toBe(0);
      else expect(k).toBe(-1);
    }
  }
  expect(run("bubble", "1 2 3 4").comparisons).toBe(3);
  expect(run("insertion", "3 2 1").moves).toBe(7);
  expect(() => run("binary", "1 2 1")).toThrow();
});
it("KMP 重叠前缀和匹配失败", () => {
  for (let i = 0; i < 100; i++) {
    const rnd = (n: number) =>
      Array.from({ length: n }, () => (Math.random() > 0.5 ? "a" : "b")).join(
        "",
      );
    const p = rnd(1 + (i % 7)),
      s = rnd((i % 24) + 1);
    expect(run("kmp", p + " " + s).vars?.结果).toBe(s.indexOf(p));
  }
});
it("空位、链尾和非法位置", () => {
  expect(run("add", "3 1 2 3").cells).toEqual([2, 3, 1]);
  expect(run("remove", "1 1").cells).toEqual([]);
  expect(() => run("remove", "2 1")).toThrow();
  expect(run("list", "1 8 7").cells).toEqual(["1(7)→X", "X(8)→NULL"]);
  expect(run("stack", "x 1 2 x").vars?.已输出).toBe("2");
  expect(run("queue", "x 1 2 x").vars?.已输出).toBe("1");
});
it("二叉树空孩子与不可达槽位", () => {
  for (const [i, expected] of ["ABDC", "BDAC", "DBCA"].entries())
    expect(run("tree-" + i, "A B C # D").vars?.输出).toBe(expected);
  expect(() => run("tree-0", "A # C D")).toThrow();
});
it("图的环、重复边、不可达点", () => {
  expect(run("bfs", "A AB AB AC BD CD EF").cells).toEqual([
    "A·0",
    "B·1",
    "C·1",
    "D·2",
    "E·—",
    "F·—",
  ]);
  expect(run("dfs", "A AB AC BD CD EF").vars?.发现顺序).toEqual("ABDC");
});
it("非负权、重边及哈夫曼成本", () => {
  expect(run("dijkstra", "A AB7 AC2 CB3 AB8 DE0").cells).toEqual([
    "A·0✓",
    "B·5✓",
    "C·2✓",
    "D·∞",
    "E·∞",
  ]);
  expect(run("huffman", "2 3 6 8").vars?.WPL).toBe(35);
  expect(() => run("dijkstra", "A AB-2")).toThrow();
});
