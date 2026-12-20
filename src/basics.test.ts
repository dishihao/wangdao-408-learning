import { it, expect } from "vitest";
import { labs } from "./basics";
const [playlist, sum, double, ring] = labs;
it("改变关系但保留实际地址", () => {
  expect(playlist.run("7 2 9").at(-1)?.cells).toEqual([
    "甲 @7 → 9",
    "乙 @2 → 结束",
    "丙 @9 → 2",
  ]);
});
it("累加与闭式公式", () => {
  for (let n = 0; n <= 50; n++)
    expect(sum.run(String(n)).at(-1)?.vars?.s).toBe((n * (n + 1)) / 2);
});
it("双链表中间与尾插", () => {
  expect(double.run("3 2").at(-1)?.cells).toEqual([
    "∅ ← 1 → 2",
    "1 ← 2 → X",
    "X ← 3 → ∅",
    "2 ← X → 3",
  ]);
  expect(double.run("1 1").at(-1)?.cells[1]).toBe("1 ← X → ∅");
});
it("队满、绕回、队空", () => {
  const fs = ring.run("3 1 2 3 - 4 - - -");
  expect(fs[3].line).toBe(1);
  expect(fs[5].vars).toEqual({ front: 1, rear: 0, 队长: 2 });
  expect(fs.at(-1)?.line).toBe(3);
});
it("拒绝非法指令", () => {
  for (const lab of labs) expect(() => lab.run("x")).toThrow();
});
