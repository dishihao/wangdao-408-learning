import { it, expect } from "vitest";
import { labs, lessons } from "./searchTrees";
import katex from "katex";
const [avg, bst, avl, buckets, linear, chain, cost] = labs;
it("每个查找实验的快照、公式与随机输入有效", () => {
  for (const l of lessons) katex.renderToString(l.formula!);
  for (const lab of labs)
    for (const input of [lab.initial, lab.random()])
      for (const f of lab.run(input)) expect(lab.code[f.line]).toBeTruthy();
});
it("排序树删除双孩子结点时保留后继右孩子；可删除到空树", () => {
  expect(bst.run("40 20 60 50 70 55;40").at(-1)?.cells).toEqual([
    "50 → (20, 60)",
    "20 → (∅, ∅)",
    "60 → (55, 70)",
    "55 → (∅, ∅)",
    "70 → (∅, ∅)",
  ]);
  expect(bst.run("3 1 2;1 3 2 5").at(-1)?.cells).toEqual(["空树"]);
});
it("AVL 四类旋转、重复值和长序列", () => {
  for (const input of ["3 2 1", "1 2 3", "3 1 2", "1 3 2 2"])
    expect(avl.run(input).at(-1)?.vars?.根).toBe(2);
  for (let j = 0; j < 50; j++) {
    const a = Array.from({ length: 20 }, () => Math.floor(Math.random() * 40));
    const f = avl.run(a.join(" ")).at(-1)!;
    expect(f.vars?.中序).toBe([...new Set(a)].sort((x, y) => x - y).join(" "));
    const edges = new Map(
      f.cells.map((x) => {
        const [key, l, r] = String(x).match(/\d+|∅/g)!;
        return [key, [l, r]];
      }),
    );
    function height(k: string): number {
      if (k === "∅") return 0;
      const [l, r] = edges.get(k)!.map(height);
      expect(Math.abs(l - r)).toBeLessThanOrEqual(1);
      return 1 + Math.max(l, r);
    }
    height(String(f.vars?.根));
  }
});
it("平均代价、桶分布、回绕、链内顺序与无空位边界", () => {
  expect(avg.run(avg.initial).at(-1)?.vars?.平均).toBe(1.7);
  expect(buckets.run("5;4 9").at(-1)?.cells[4]).toBe("4｜4, 9");
  expect(linear.run("5;4 9 5").at(-1)?.cells[1]).toBe("1｜5");
  expect(chain.run("5;4 9").at(-1)?.cells[4]).toBe("4｜4→9");
  expect(cost.run("5;4 9").at(-1)?.vars).toEqual({ 成功: "3/2", 失败: "8/5" });
  expect(() => cost.run("2;1 2")).toThrow();
  expect(() => avl.run("1;3")).toThrow();
});
