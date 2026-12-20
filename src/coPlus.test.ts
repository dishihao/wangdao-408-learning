import { it, expect } from "vitest";
import { labs } from "./coPlus";
function run(name: string, s: string) {
  return labs.find((l) => l.lesson === "co-plus-" + name)!.run(s);
}
it("直接与间址读取", () => {
  expect(run("cycle", "0 26 35 12 0").at(-1)?.vars?.逻辑读次数).toBe(2);
  const result = run("cycle", "1 120 40 80 9").at(-1)!;
  expect(result.cells).toEqual(["PC=121", "IR=LOAD 40", "EA=80", "R=9"]);
  expect(result.vars?.逻辑读次数).toBe(3);
  expect(() => run("cycle", "1 50 80 80 9")).toThrow();
});
it("单总线边界结果", () => {
  for (const a of [0, 1, 127, 128, 255])
    for (const b of [0, 1, 127, 128, 255])
      for (const op of [0, 1]) {
        const value = op ? a - b : a + b,
          fs = run("path", [op, a, b].join(" "));
        expect(fs[2].cells[0]).toBe("R1=" + (value & 255));
        expect(fs[2].vars?.[op ? "借位" : "进位"]).toBe(
          Number(value < 0 || value > 255),
        );
      }
});
it("两个有效指令的进入 EX 时间和总拍数", () => {
  for (const [s, n] of [
    ["0 0 0", 8],
    ["0 1 0", 6],
    ["1 1 0", 7],
    ["1 0 0", 8],
    ["2 0 0", 6],
    ["2 0 1", 8],
  ] as const) {
    const fs = run("hazard", s);
    expect(fs.length).toBe(n);
    expect(fs[n - 3].cells[2]).toBe("EX · B");
    expect(fs[n - 1].cells[4]).toBe("WB · B");
  }
});
it("故障可重试，外中断受屏蔽", () => {
  expect(run("irq", "0 0 400").at(-1)?.cells[0]).toBe("PC=400");
  expect(run("irq", "1 1 400").at(-1)?.cells[0]).toBe("PC=404");
  expect(run("irq", "1 0 400").at(-1)?.cells[1]).toBe("请求待处理");
});
it("稳态负载与不可服务边界", () => {
  expect(run("driven", "200000 20 100 5 10").at(-1)?.vars?.需求比例).toBe(0.2);
  expect(run("driven", "1000000 1 1 1 1").at(-1)?.vars?.需求比例).toBe(2);
  expect(() => run("driven", "1000000 0 1 1 1")).toThrow();
});
it("拒绝不完整参数", () => {
  for (const lab of labs) expect(() => lab.run("")).toThrow();
});
