import { describe, it, expect } from "vitest";
import { course } from "./net";
import { labs } from "./net-labs";
function run(id: string, s: string) {
  return labs.find((l) => l.id === "net-lab-" + id)!.run(s);
}
function last(id: string, s: string) {
  return run(id, s).at(-1)!;
}
describe("网络课程及演示约束", () => {
  it("每个知识点有章节、可达的关联和实验", () => {
    for (const l of course.lessons) {
      expect(course.chapters[l.chapter - 1].topics).toContain(l.title);
      expect(labs.some((t) => t.lesson === l.id)).toBe(true);
      for (const id of l.related)
        expect(course.lessons.some((k) => k.id === id)).toBe(true);
    }
  });
  for (const t of labs)
    it(t.title + " 拒绝无效值，所有帧有有效代码行和高亮", () => {
      expect(() => t.run("")).toThrow();
      expect(() => t.run("0".repeat(513))).toThrow();
      for (const input of [
        t.initial,
        ...Array.from({ length: 10 }, t.random),
      ]) {
        const frames = t.run(input);
        expect(frames.length).toBeGreaterThan(1);
        for (const row of frames) {
          expect(t.code[row.line]).toBeTruthy();
          expect(row.active?.every((i) => i >= 0 && i < row.cells.length)).toBe(
            true,
          );
        }
      }
    });
});
describe("网络计算", () => {
  it("不同开销与延迟", () => {
    expect(last("delay", "1500 12 200").vars?.总毫秒).toBe(2);
    expect(run("layers", "2")[2].vars?.字节).toBe(64);
    expect(run("layers", "1460")[2].vars?.字节).toBe(1518);
    expect(last("channel", "3000 4 7").vars?.每秒比特).toBe(9000);
    expect(() => run("channel", "500 3 10")).toThrow();
  });
  it("CRC 手算与一位差错", () => {
    expect(last("crc", "1011 1101").vars).toMatchObject({
      发送串: "1011100",
      接收余数: "000",
    });
    expect(last("crc", "11 101").vars?.发送串).toBe("1111");
    for (let i = 1; i <= 7; i++)
      expect(last("crc", "1011 1101 " + i).vars?.接收余数).not.toBe("000");
    expect(() => run("crc", "101 0000")).toThrow();
  });
  it("全部短输入 CRC 用独立的寄存器递推复算", () => {
    for (let d = 0; d < 64; d++) {
      const bits = d.toString(2).padStart(6, "0");
      let r = 0;
      for (const bit of bits) {
        const feedback = (r >> 2) ^ Number(bit);
        r = ((r << 1) & 7) ^ (feedback ? 3 : 0);
      }
      expect(last("crc", bits + " 1011").vars?.发送串).toBe(
        bits + r.toString(2).padStart(3, "0"),
      );
    }
  });
  it("重发范围", () => {
    expect(last("stop", "0").vars?.重传次数).toBe(0);
    expect(last("stop", "1").vars?.重传次数).toBe(1);
    for (let i = 0; i <= 8; i++) {
      expect(last("gbn", "8 " + i).vars?.重传次数).toBe(8 - i);
      expect(last("sr", "8 " + i).vars?.重传次数).toBe(i === 8 ? 0 : 1);
    }
  });
  it("IPv4 边界和异常值", () => {
    expect(last("subnet", "192.0.2.145/26").cells).toEqual([
      "192.0.2.129",
      "192.0.2.190",
    ]);
    expect(last("subnet", "255.255.255.255/0").vars?.地址数).toBe(4294967294);
    expect(last("subnet", "255.255.255.255/31").cells).toEqual([
      "255.255.255.254",
      "255.255.255.255",
    ]);
    expect(last("subnet", "0.0.0.0/32").cells).toEqual(["0.0.0.0"]);
    for (const s of ["256.1.1.1/3", "1.2.3.4/33", "0.01.0.0/16", "1.2.3.4"])
      expect(() => run("subnet", s)).toThrow();
  });
  it("最长前缀匹配与无路由", () => {
    expect(
      last(
        "route",
        "172.16.95.1 172.16.96.0/19 172.16.64.0/18 172.16.0.0/16 0.0.0.0/0",
      ).vars?.选中,
    ).toBe("172.16.64.0/18");
    expect(last("route", "172.16.95.1 172.16.96.0/19").vars?.选中).toBe("无");
    expect(() => run("route", "1.2.3.4 1.2.3.4/8")).toThrow();
  });
  it("TCP 序号回绕与窗口不足", () => {
    expect(last("tcp", "100 900 30").vars).toEqual({ 序号: 132, 确认号: 902 });
    expect(last("tcp", "4294967295 4294967294 0").vars).toEqual({
      序号: 1,
      确认号: 0,
    });
    expect(last("flow", "9000 7200 4800").vars?.可新发).toBe(2400);
    expect(last("flow", "1 2 3").vars?.可新发).toBe(0);
  });
  it("应用层延迟", () => {
    expect(last("dns", "2 15 20 25 0").vars?.总毫秒).toBe(62);
    expect(last("dns", "2 15 20 25 1").vars?.总毫秒).toBe(2);
    expect(last("http", "4 40 0").vars?.总毫秒).toBe(320);
    expect(last("http", "4 40 1").vars?.总毫秒).toBe(200);
  });
});
it("精确聚合与额外覆盖", () => {
  expect(last("aggregate", "192.0.2.0/25 192.0.2.128/25").cells).toEqual([
    "192.0.2.0/24",
  ]);
  expect(last("aggregate", "10.0.1.0/24 10.0.2.0/24").vars?.多覆盖).toBe(512);
  expect(() => run("aggregate", "10.0.1.0/24 10.0.0.0/16")).toThrow();
});
