import { it, expect } from "vitest";
import { labs } from "./netPlus";
const [cd, arp, nat, reno, frag] = labs.map((l) => l.run);
it("碰撞边界", () => {
  expect(cd("10 20 19")[2].cells[1]).toBe("甲发现 39 μs");
  expect(cd("10 20 20")).toHaveLength(3);
});
it("直连与网关", () => {
  expect(arp("1 12 1")).toHaveLength(3);
  expect(arp("2 12 0").at(-1)?.cells[0]).toContain("网关");
});
it("端口映射", () =>
  expect(nat("3000 5001 2").at(-1)?.cells[2]).toBe("10.0.0.3:3000"));
it("快速恢复前后", () => {
  expect(reno("12 8 D").map((f) => f.cells[0])).toEqual([
    "窗口 12",
    "窗口 9",
    "窗口 6",
  ]);
  expect(() => reno("1 8 D")).toThrow();
});
it("分片守恒和偏移", () => {
  for (let m = 68; m <= 1500; m += 7) {
    let pos = 0;
    for (const f of frag("3021 " + m).slice(1)) {
      expect(f.vars!.偏移).toBe(pos / 8);
      expect(+f.vars!.总长).toBeLessThanOrEqual(m);
      pos += +f.vars!.总长 - 20;
    }
    expect(pos).toBe(3001);
  }
});
