import { describe, it, expect } from "vitest";
import { course } from "./co";
const run = (key: string, input: string) =>
  course.labs.find((l) => l.lesson === "co-" + key)!.run(input);
const last = (key: string, input: string) => run(key, input).at(-1)!.vars!;
describe("计组实验", () => {
  it("混合指令不直接平均", () =>
    expect(last("time", "2000 3000 1 1000 3").微秒).toBe(3));
  it("进制转换含零和最大数，拒绝非法位", () => {
    for (const n of [0, 1, 7, 8, 65537, 0xffffffff])
      for (const base of [2, 8, 10, 16])
        expect(last("base", base + " " + n.toString(base) + " 16").结果).toBe(
          n.toString(16).toUpperCase(),
        );
    expect(() => run("base", "8 18 10")).toThrow();
    expect(() => run("base", "10 4294967296 2")).toThrow();
  });
  it("最小负数只有补码和移码", () => {
    const a = run("code", "8 -128");
    expect(a[0].cells).toEqual(["无表示"]);
    expect(a[2].vars?.补码).toBe("10000000");
    expect(a[3].vars?.移码).toBe("00000000");
  });
  it("四位加法穷举进位与溢出", () => {
    for (let a = -8; a < 8; a++)
      for (let b = -8; b < 8; b++) {
        const r = last("add", "4 " + a + " " + b);
        expect(r.补码值).toBe(((a + b) << 28) >> 28);
        expect(r.进位).toBe(+((a & 15) + (b & 15) >= 16));
        expect(r.溢出).toBe(+(a + b !== r.补码值));
      }
  });
  it("单精度正常数、负零、非规格化数、舍入和上溢", () => {
    for (const [s, hex] of [
      ["-5.5", "c0b00000"],
      ["-0", "80000000"],
      ["1.401298464324817e-45", "00000001"],
      ["16777217", "4b800000"],
      ["1e40", "7f800000"],
    ])
      expect(run("float", s)[0].vars?.十六进制).toBe(hex);
  });
  it("地址高低位分离", () => {
    expect(last("chip", "16384 16 4096 8 9000")).toMatchObject({
      片内地址: 808,
      片内地址位: 12,
    });
    expect(() => run("chip", "16 16 4 8 16")).toThrow();
  });
  it("直接映射与全相联的冲突差异", () => {
    expect(last("cache", "2 8 1 0 2 10 0 7 16 0")).toMatchObject({
      命中: 1,
      平均ns: 9.5,
    });
    expect(last("cache", "2 8 2 0 2 10 0 7 16 0").命中).toBe(2);
  });
  it("组相联 LRU 命中换序，FIFO 不换序", () => {
    expect(last("cache", "4 4 2 0 1 50 0 8 3 16 0").命中).toBe(2);
    expect(last("cache", "4 4 2 1 1 50 0 8 3 16 0").命中).toBe(1);
  });
  it("相对寻址按字节换算", () =>
    expect(last("addr", "100 4 -3 4").目标).toBe(92));
  it("空泡插入及单条指令不受后续暂停影响", () => {
    expect(last("pipe", "5 8 2 2").总ns).toBe(28);
    expect(last("pipe", "5 1 2 20").总ns).toBe(10);
  });
  it("总线实际带宽", () =>
    expect(last("bus", "64 100 2 75").有效MB每秒).toBe(1200));
  it("DMA 末地址与下一地址", () =>
    expect(last("dma", "128 4 3").下一地址).toBe(140));
  it.each(course.labs)("$title 默认与随机轨迹、非法参数", (lab) => {
    for (const input of [lab.initial, lab.random(), lab.random()]) {
      const a = lab.run(input);
      expect(a.length).toBeGreaterThan(0);
      expect(a.length).toBeLessThan(1000);
      expect(
        a.every(
          (v) =>
            lab.code[v.line] &&
            v.cells.length &&
            v.active?.every((i) => i >= 0 && i < v.cells.length),
        ),
      ).toBe(true);
    }
    expect(() => lab.run("")).toThrow();
    expect(() => lab.run("9".repeat(2000))).toThrow();
  });
});
it("计组数值题与轨迹复核", () => {
  const correct = (id: string, n: number) => {
    const q = course.lessons.find((x) => x.id === "co-" + id)!.quiz[n - 1];
    return q.options[q.answer];
  };
  expect(correct("time", 1)).toBe(((2e6 * 2.5) / 1e9) * 1000 + " ms");
  expect(correct("base", 1)).toBe(parseInt("101101", 2).toString(8));
  expect(correct("base", 2)).toBe(parseInt("73", 8).toString(16).toUpperCase());
  expect(correct("code", 2)).toBe(run("code", "4 -6")[2].vars?.补码);
  expect(correct("float", 1)).toBe(String(run("float", "0.25")[2].vars?.阶码));
  expect(correct("chip", 2)).toBe(
    [Math.floor(2050 / 1024), 2050 % 1024].join(" 和 "),
  );
  expect(correct("cache", 1)).toBe(
    String(last("cache", "2 8 1 0 1 60 0 7 16 0").命中),
  );
  expect(correct("cache", 2)).toBe(
    [0, 1]
      .map((p) => last("cache", "2 1 2 " + p + " 1 60 0 1 0 2 0").命中)
      .join(" 和 "),
  );
  expect(correct("pipe", 1)).toBe(
    String((4 * 7) / Number(last("pipe", "4 7 1 0").周期数)),
  );
  expect(correct("pipe", 2)).toBe(last("pipe", "3 4 5 0").总ns + " ns");
  expect(correct("bus", 2)).toBe(String(last("bus", "64 100 1 80").有效MB每秒));
  expect(correct("dma", 1)).toBe(String(last("dma", "200 2 8").下一地址));
});
