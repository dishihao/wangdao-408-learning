import { expect, it } from "vitest";
import { labs } from "./moreGraphs";
const end = (i: number, s: string) => labs[i].run(s).at(-1)!;
it("生成树最优值与不连通图", () => {
  for (const i of [0, 1]) {
    expect(end(i, "4 AB4 AC3 BC1 BD2 CD6").vars?.总权值).toBe(6);
    expect(end(i, "4 AB1 BC2 AC3 CD6 BD8").vars?.总权值).toBe(9);
    expect(end(i, "3 AB0").text).toContain("不连通");
    expect(() => end(i, "3 AB1 BA2")).toThrow();
  }
});
it("随机连通图的两种算法总价相等", () => {
  for (let i = 0; i < 40; i++) {
    const raw = labs[0].random();
    expect(end(0, raw).vars?.总权值).toBe(end(1, raw).vars?.总权值);
  }
});
it("有向全源距离和不可达", () => {
  expect(end(2, labs[2].initial).cells).toEqual([
    "A → 0 / 2 / 5 / 6",
    "B → ∞ / 0 / 3 / 4",
    "C → ∞ / ∞ / 0 / 1",
    "D → ∞ / ∞ / ∞ / 0",
  ]);
});
it("环、多个源与多条关键路径", () => {
  expect(end(3, "4 AB1 BC1 CB1 CD1").vars?.已输出).toBe("A");
  expect(end(3, "4 AC1 BC1 CD1").vars?.已输出).toBe("A→B→C→D");
  expect(end(4, labs[4].initial).text).toBe("总工期 7，关键活动：AB(3)、BD(4)");
  expect(end(4, "4 AB3 AC2 BD4 CD5").text).toBe(
    "总工期 7，关键活动：AB(3)、AC(2)、BD(4)、CD(5)",
  );
  expect(() => end(4, "4 AC1 BC1 CD1")).toThrow();
});
