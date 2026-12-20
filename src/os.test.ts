import { it, expect } from "vitest";
import { course } from "./os";
function run(id: string, input: string) {
  return course.labs.find((x) => x.id === "os-" + id)!.run(input);
}
function last(id: string, input: string) {
  return run(id, input).at(-1)!;
}
it("全部实验验证示例、随机回放及非法输入", () => {
  for (const lab of course.labs) {
    expect(() => lab.run("")).toThrow();
    expect(() => lab.run("x".repeat(601))).toThrow();
    for (const input of [
      lab.initial,
      ...Array.from({ length: 10 }, lab.random),
    ]) {
      const frames = lab.run(input);
      expect(frames.length).toBeGreaterThan(0);
      expect(frames.length).toBeLessThan(1000);
      for (const f of frames) {
        expect(lab.code[f.line]).toBeTruthy();
        expect(
          f.active?.every((i) => i >= 0 && i < f.cells.length) ?? true,
        ).toBe(true);
      }
    }
  }
});
it("SRTF 抢占，FCFS 不抢占", () => {
  const tasks = "0 5 1; 1 2 2";
  expect(last("cpu-SRTF", tasks).vars).toEqual({ 平均周转: 4.5, 平均等待: 1 });
  expect(last("cpu-FCFS", tasks).vars).toEqual({ 平均周转: 5.5, 平均等待: 2 });
});
it("轮转片末先加入新进程，空闲段保留", () => {
  expect(last("cpu-RR", "2; 1 4 0; 3 1 0").cells).toEqual([
    "空闲 0–1",
    "P1 1–3",
    "P2 3–4",
    "P1 4–6",
  ]);
  expect(() => run("cpu-RR", "0; 0 1 1")).toThrow();
});
it("优先数、响应比与最短作业策略有别", () => {
  const tasks = "0 6 1; 0 6 0; 1 2 2; 4 1 1";
  expect(last("cpu-Priority", tasks).cells[0]).toBe("P2 0–6");
  expect(last("cpu-HRRN", tasks).cells[1]).toBe("P3 6–8");
  expect(last("cpu-SJF", tasks).cells[1]).toBe("P4 6–7");
});
it("银行家多个资源分量分别比较并验证最大声明", () => {
  expect(last("safety", "1 0; 0 2 1 2; 1 0 1 2").cells).toEqual(["P1", "P2"]);
  expect(last("safety", "0; 3 4; 1 2").vars?.安全).toBe("否");
  expect(() => run("safety", "1; 1 5")).toThrow();
});
it("页面置换标准序列与空框", () => {
  const refs = "3; 7 0 1 2 0 3 0 4 2 3 0 3 2";
  for (const [id, result] of Object.entries({
    LRU: 9,
    FIFO: 10,
    OPT: 7,
    CLOCK: 9,
  })) {
    expect(last("mem-" + id, refs).vars?.缺页).toBe(result);
    expect(last("mem-" + id, "1; 1 1 1").vars?.缺页).toBe(1);
  }
});
it("连续分区、分页、分段边界", () => {
  expect(last("first", "12 8 5; 7 10").cells).toEqual([5, 8, 5]);
  expect(last("best", "12 8 5; 7 10").cells).toEqual([2, 1, 5]);
  expect(last("translate", "1024; 4 7 1; 1030").vars?.物理地址).toBe(7174);
  expect(() => run("translate", "1023; 1; 1")).toThrow();
  expect(last("segment", "2000 300; 300").text).toContain("越界");
});
it("扫描触边与回卷、最近请求选择", () => {
  const req = "40 99; 10 60 80";
  expect(last("disk-SCAN", req).vars?.总距离).toBe(148);
  expect(last("disk-C-SCAN", req).vars?.总距离).toBe(168);
  expect(last("disk-SSTF", "50 100; 10 55 80").vars?.总距离).toBe(100);
});
it("阻塞者不能直接运行，V 后为零也唤醒", () => {
  expect(last("states", "1 3 1").active).toEqual([2]);
  expect(last("sem", "1; 1 1 0").cells).toEqual(["S=0"]);
});
it("快表命中、LRU 淘汰与访存统计", () => {
  expect(last("tlb", "1024 2; 4 7 1; 0 1030 1 2048 1024").vars).toEqual({
    累计访存: 9,
    快表命中: 1,
  });
});
