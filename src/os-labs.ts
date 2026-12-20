import type { Frame, Lab } from "./model";

function check(
  condition: unknown,
  error = "请按示例输入非负整数，检查参数数量与范围。",
): asserts condition {
  if (!condition) throw new Error(error);
}
function groups(input: string, min: number, max = min) {
  check(input.length <= 600);
  const parts = input.trim().split(/\s*[;；]\s*/);
  check(parts.length >= min && parts.length <= max);
  return parts.map((group) => {
    const nums = group.trim().split(/[\s,，]+/);
    check(nums.length <= 40 && nums.every((n) => /^\d{1,6}$/.test(n)));
    return nums.map(Number);
  });
}
const rand = (n: number) => Math.floor(Math.random() * n);
const sequence = (n: number, max: number) =>
  Array.from({ length: n }, () => rand(max)).join(" ");
const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
function schedule(policy: string): Lab {
  const rr = policy === "RR";
  return {
    id: "os-cpu-" + policy,
    lesson: "os-cpu",
    title: (policy === "Priority" ? "非抢占优先级" : policy) + " 调度",
    hint:
      "单核无切换开销。每组输入到达时刻、运行时长、优先数（小者优先），分号分隔，最多 8 组，每项 0～30，时长为正。同分按到达、编号。" +
      (rr ? "第一组单独输入时间片 1～30，片末新到者先于本进程排队。" : ""),
    initial: (rr ? "2; " : "") + "0 5 3; 1 2 1; 3 1 2",
    random: () =>
      (rr ? "2; " : "") +
      Array.from({ length: 4 }, () =>
        [rand(6), 1 + rand(6), rand(4)].join(" "),
      ).join("; "),
    code: [
      "按到达时刻加入就绪队列",
      "队列空则跳到下一次到达",
      "选取进程：" +
        (
          {
            FCFS: "队首",
            SJF: "最短作业",
            SRTF: "剩余时间最短",
            HRRN: "响应比最高",
            RR: "队首",
            Priority: "优先数最小（非抢占）",
          } as Record<string, string>
        )[policy],
      "运行并扣除本段用时",
      "未完成则重新入队",
      "完成：计算周转和等待",
      "求所有进程的平均指标",
    ],
    complexity:
      "每次决策排序就绪队列，常用比较排序 O(n log n)，保存队列 O(n)，不含回放。",
    run(input) {
      const data = groups(input, rr ? 2 : 1, rr ? 9 : 8);
      const quantum = rr ? data.shift()! : [1];
      check(quantum.length === 1 && quantum[0] >= 1 && quantum[0] <= 30);
      const incoming = data
        .map((row, i) => {
          check(row.length === 3 && row.every((x) => x <= 30) && row[1] > 0);
          const [at, burst, priority] = row;
          return { at, burst, priority, left: burst, id: i + 1 };
        })
        .sort((a, b) => a.at - b.at || a.id - b.id);
      const ready: typeof incoming = [],
        frames: Frame[] = [],
        timeline: string[] = [];
      const turns: number[] = [],
        waits: number[] = [];
      let time = 0;
      function add() {
        while (incoming.length && incoming[0].at <= time)
          ready.push(incoming.shift()!);
      }
      while (incoming.length || ready.length) {
        if (!ready.length && incoming.length && incoming[0].at > time) {
          timeline.push("空闲 " + time + "–" + incoming[0].at);
          time = incoming[0].at;
          frames.push({
            line: 1,
            text: "还没有可运行的进程，时钟跳到 " + time,
            cells: [...timeline],
          });
        }
        add();
        const rank = (p: (typeof ready)[number]) =>
          policy === "HRRN"
            ? -(time - p.at + p.burst) / p.burst
            : policy === "Priority"
              ? p.priority
              : p.left;
        if (!rr && policy !== "FCFS")
          ready.sort((a, b) => rank(a) - rank(b) || a.at - b.at || a.id - b.id);
        const p = ready.shift()!;
        const used = Math.min(
          p.left,
          rr ? quantum[0] : policy === "SRTF" ? 1 : p.left,
        );
        const reason =
          policy === "HRRN" ? "，响应比 " + (-rank(p)).toFixed(2) : "";
        timeline.push("P" + p.id + " " + time + "–" + (time + used));
        time += used;
        p.left -= used;
        add();
        if (p.left) ready.push(p);
        const turn = time - p.at;
        if (!p.left) {
          turns.push(turn);
          waits.push(turn - p.burst);
        }
        frames.push({
          line: p.left ? 4 : 5,
          text:
            "选 P" +
            p.id +
            reason +
            "，运行 " +
            used +
            "。" +
            (p.left
              ? "剩余 " + p.left + "，重新参与调度。"
              : "完成，周转 " +
                time +
                "−" +
                p.at +
                "=" +
                turn +
                "，等待 " +
                (turn - p.burst) +
                "。"),
          cells: [...timeline],
          active: [timeline.length - 1],
          vars: {
            时刻: time,
            待调度:
              ready.map((q) => "P" + q.id + "余" + q.left).join("、") || "空",
          },
        });
      }
      frames.push({
        line: 6,
        text:
          "总周转 " +
          sum(turns) +
          "，总等待 " +
          sum(waits) +
          "，分别除以 " +
          turns.length +
          "。",
        cells: timeline,
        vars: {
          平均周转: sum(turns) / turns.length,
          平均等待: sum(waits) / waits.length,
        },
      });
      return frames;
    },
  };
}

function replace(policy: string): Lab {
  return {
    id: "os-mem-" + policy,
    lesson: "os-replace",
    title: policy + " 页面置换",
    hint: "页框数 1～10；访问页号序列（最多 40 次）。初始为空，CLOCK 先检查指针，命中置位但不移动指针。",
    initial: "3; 1 2 3 1 4 2 5 1 2 3 4 5",
    random: () => "3; " + sequence(12, 6),
    code: [
      "查页框，命中时更新访问信息",
      "缺页时优先找空框",
      "CLOCK 清零并前进",
      "淘汰并装入新页",
      "统计缺页率",
    ],
    complexity:
      "设访问 m 次、页框 n 个。OPT 直接前瞻最坏 O(m²n)，其余 O(mn)，维护页框 O(n)。",
    run(input) {
      const [params, refs] = groups(input, 2);
      const n = params[0];
      check(params.length === 1 && n >= 1 && n <= 10);
      const pages = Array<number>(n).fill(-1),
        last = pages.slice(),
        bit = pages.map(() => 0);
      const frames: Frame[] = [];
      let pointer = 0,
        fault = 0;
      const clock = policy === "CLOCK";
      const cells = () =>
        pages.map(
          (p, i) => (p < 0 ? "空" : p) + (clock ? " / 位" + bit[i] : ""),
        );
      refs.forEach((ref, t) => {
        let k = pages.indexOf(ref),
          line = 0,
          action = "命中，无需换页";
        if (k < 0) {
          fault++;
          k = pages.indexOf(-1);
          line = 1;
          action = "缺页，使用空框";
          if (k === -1) {
            line = 3;
            if (clock || policy === "FIFO") {
              while (clock && bit[pointer]) {
                bit[pointer] = 0;
                frames.push({
                  line: 2,
                  text:
                    "访问 " +
                    ref +
                    " 缺页，页 " +
                    pages[pointer] +
                    " 有第二次机会，清位并前进。",
                  cells: cells(),
                  active: [pointer],
                });
                pointer = (pointer + 1) % n;
              }
              k = pointer;
            } else if (policy === "LRU") k = last.indexOf(Math.min(...last));
            else {
              const next = pages.map((p) => {
                const x = refs.indexOf(p, t + 1);
                return x < 0 ? Infinity : x;
              });
              k = next.indexOf(Math.max(...next));
            }
            action = "缺页，淘汰 " + pages[k];
          }
          pages[k] = ref;
          pointer = (k + 1) % n;
        }
        bit[k] = 1;
        last[k] = t;
        frames.push({
          line,
          text: "访问页 " + ref + "：" + action + "。",
          cells: cells(),
          active: [k],
          vars: {
            访问: t + 1,
            缺页: fault,
            ...(clock || policy === "FIFO"
              ? { 下次检查框号从零起: pointer }
              : {}),
          },
        });
      });
      frames.push({
        line: 4,
        text:
          "缺页率 = " +
          fault +
          " / " +
          refs.length +
          " ≈ " +
          ((100 * fault) / refs.length).toFixed(2) +
          "%",
        cells: cells(),
        vars: { 缺页: fault, 命中: refs.length - fault },
      });
      return frames;
    },
  };
}

const bank: Lab = {
  id: "os-safety",
  lesson: "os-bank",
  title: "银行家安全性检查",
  hint: "首组为可用资源向量，之后每组为一个进程的已分配向量、最大需求向量（依次拼接）。最多 5 类资源，10 个进程。",
  initial: "1 1; 1 0 3 1; 1 1 2 2; 0 1 1 2",
  random: () => 1 + rand(4) + " " + rand(3) + "; 1 0 3 1; 1 1 2 2; 0 1 1 2",
  code: [
    "Need = Max − Allocation",
    "Work = Available",
    "寻找 Need ≤ Work 的未完成进程",
    "Work += Allocation，标记完成",
    "检查是否都能完成",
  ],
  complexity: "n 个进程、m 类资源，最坏 O(n²m)，空间 O(nm)。",
  run(input) {
    const [work, ...rows] = groups(input, 2, 11);
    const n = work.length;
    check(n <= 5);
    const pending = rows.map((row, i) => {
      check(row.length === 2 * n);
      const allocation = row.slice(0, n),
        need = row.slice(n).map((x, j) => x - allocation[j]);
      check(
        need.every((v) => v >= 0),
        "最大需求不能小于已分配量。",
      );
      return { allocation, need, id: i + 1 };
    });
    check(
      pending.every((p) =>
        p.need.every(
          (x, j) =>
            x + p.allocation[j] <=
            work[j] + sum(pending.map((other) => other.allocation[j])),
        ),
      ),
      "单个进程最大需求超过系统资源总量。",
    );
    const path: string[] = [];
    const cells = () =>
      pending.map((p) => "P" + p.id + " 需 " + p.need.join(","));
    const frames: Frame[] = [
      {
        line: 0,
        text: "逐项相减得到剩余需求。可用 " + work.join(",") + "。",
        cells: cells(),
      },
    ];
    while (pending.length) {
      const i = pending.findIndex((p) => p.need.every((v, j) => v <= work[j]));
      if (i < 0) break;
      const p = pending[i];
      frames.push({
        line: 2,
        text: "P" + p.id + " 的每一项需求都不超过 " + work.join(",") + "。",
        cells: cells(),
        active: [i],
      });
      pending.splice(i, 1);
      path.push("P" + p.id);
      p.allocation.forEach((v, j) => (work[j] += v));
      frames.push({
        line: 3,
        text: "模拟完成，归还原占用 " + p.allocation.join(",") + "。",
        cells: [...path],
        vars: { 可用: work.join(",") },
      });
    }
    frames.push({
      line: 4,
      text: pending.length
        ? "不安全，余下进程无法保证完成。不能据此断言已死锁。"
        : "安全，框内是一个可行顺序。",
      cells: pending.length ? cells() : path,
      vars: { 安全: pending.length ? "否" : "是", 可用: work.join(",") },
    });
    return frames;
  },
};

function fit(best: boolean): Lab {
  return {
    id: best ? "os-best" : "os-first",
    lesson: "os-fit",
    title: best ? "最佳适应" : "首次适应",
    hint: "按地址递增排列的分离空闲区大小；请求大小序列。每项为正整数，分配失败则跳过，不回收。",
    initial: "100 500 200 300 600; 212 417 112 426",
    random: () =>
      "10 30 20 15; " + Array.from({ length: 5 }, () => 1 + rand(20)).join(" "),
    code: [
      "按地址遍历空闲区",
      best ? "选能容纳请求的最小区" : "选首个能容纳请求的区",
      "从低地址端分配，扣除大小",
      "没有合适分区则失败",
    ],
    complexity: "m 个请求、n 个分区，最坏 O(mn)，分区表 O(n)。",
    run(input) {
      const [free, req] = groups(input, 2);
      check([...free, ...req].every((x) => x > 0));
      const frames: Frame[] = [
        { line: 0, text: "每格是一个独立空闲区的剩余大小。", cells: [...free] },
      ];
      let comparisons = 0;
      for (const amount of req) {
        let k = -1;
        for (let i = 0; i < free.length; i++) {
          comparisons++;
          if (free[i] >= amount && (k < 0 || free[i] < free[k])) {
            k = i;
            if (!best) break;
          }
        }
        if (k >= 0) free[k] -= amount;
        frames.push({
          line: k < 0 ? 3 : 2,
          text:
            "申请 " +
            amount +
            (k < 0
              ? "，没有足够大的连续空闲区。"
              : "，分到第 " + (k + 1) + " 区，余 " + free[k] + "。"),
          cells: [...free],
          active: k < 0 ? [] : [k],
          comparisons,
          vars: { 总空闲: sum(free) },
        });
      }
      return frames;
    },
  };
}

function disk(policy: string): Lab {
  return {
    id: "os-disk-" + policy,
    lesson: "os-disk",
    title: policy + " 磁盘调度",
    hint: "起始磁道、最大磁道；请求序列。最小磁道 0，初始向上，全部请求预先到达，回卷计距离，最后一次服务即停。SSTF 同距按输入顺序。",
    initial: "50 199; 82 170 43 140 24 16 190",
    random: () => rand(200) + " 199; " + sequence(8, 200),
    code: [
      "记录初始位置",
      "选择下一请求",
      "到达上界",
      "回卷至零",
      "汇总移动距离",
    ],
    complexity:
      "n 个请求。FCFS O(n)，SSTF O(n²)，扫描类排序 O(n log n)，辅助空间 O(n)。",
    run(input) {
      const [params, req] = groups(input, 2);
      let [pos, max] = params;
      check(params.length === 2 && pos <= max && req.every((x) => x <= max));
      const path = [pos];
      let total = 0;
      const frames: Frame[] = [
        { line: 0, text: "初始位置 " + pos, cells: [pos] },
      ];
      function move(to: number, line = 1) {
        const delta = Math.abs(to - pos);
        total += delta;
        path.push(to);
        frames.push({
          line,
          text:
            (line === 1 ? "服务请求" : line === 2 ? "到达上界" : "回卷") +
            "，|" +
            to +
            "−" +
            pos +
            "|=" +
            delta,
          cells: [...path],
          active: [path.length - 1],
          vars: { 总距离: total },
        });
        pos = to;
      }
      if (policy === "FCFS") req.forEach((v) => move(v));
      else if (policy === "SSTF") {
        while (req.length) {
          const chosen = req.reduce((a, b) =>
            Math.abs(a - pos) <= Math.abs(b - pos) ? a : b,
          );
          req.splice(req.indexOf(chosen), 1);
          move(chosen);
        }
      } else {
        const ordered = req.slice().sort((a, b) => a - b);
        const left = ordered.filter((v) => v < pos),
          right = ordered.filter((v) => v >= pos);
        right.forEach((v) => move(v));
        if (left.length) {
          if (pos < max) move(max, 2);
          if (policy === "C-SCAN") move(0, 3);
          else left.reverse();
          left.forEach((v) => move(v));
        }
      }
      frames.push({
        line: 4,
        text:
          "路径相邻两项差的绝对值相加，得到总移动距离 " + total + " 条磁道。",
        cells: path,
        vars: { 总距离: total },
      });
      return frames;
    },
  };
}

const page: Lab = {
  id: "os-translate",
  lesson: "os-page",
  title: "分页地址转换",
  hint: "页大小（2 的幂，字节）；页表中的页框号（从页 0 开始，全部在内存）；逻辑字节地址序列。",
  initial: "1024; 4 7 1 3; 1030 2048 4096",
  random: () => "256; 2 0 4 1; " + sequence(5, 1200),
  code: [
    "页号 = 地址整除页大小，页内偏移 = 地址取余",
    "检查页号是否越界",
    "查表，物理地址 = 页框号 × 页大小 + 偏移",
  ],
  complexity: "每次直接查单级页表 O(1)，不含绘图。",
  run(input) {
    const [params, map, refs] = groups(input, 3);
    const size = params[0];
    check(
      params.length === 1 && size > 0 && Number.isInteger(Math.log2(size)),
      "页大小必须是 2 的非负整数次幂。",
    );
    const frames: Frame[] = [];
    for (const address of refs) {
      const p = Math.floor(address / size),
        offset = address % size;
      const cells = map.map((frame, i) => "页" + i + " → 框" + frame);
      frames.push({
        line: 0,
        text: address + " = " + p + " × " + size + " + " + offset,
        cells,
        vars: { 页号: p, 偏移: offset },
      });
      if (p >= map.length)
        frames.push({ line: 1, text: "超过页表范围，地址越界。", cells });
      else
        frames.push({
          line: 2,
          text:
            "偏移不变，替换页号得到 " +
            map[p] +
            " × " +
            size +
            " + " +
            offset +
            "。",
          cells,
          active: [p],
          vars: { 物理地址: map[p] * size + offset },
        });
    }
    return frames;
  },
};
const segment: Lab = {
  id: "os-segment",
  lesson: "os-segmented",
  title: "分段地址转换",
  hint: "段基址、段长（字节）；一组段内偏移。",
  initial: "4096 512; 0 511 512 700",
  random: () => "1024 256; " + sequence(6, 400),
  code: [
    "取出指定段的基址与长度",
    "偏移 ≥ 段长则越界",
    "物理地址 = 基址 + 偏移",
  ],
  complexity: "单次计算时间、额外空间 O(1)。",
  run(input) {
    const [params, refs] = groups(input, 2);
    const [base, len] = params;
    check(params.length === 2 && len > 0);
    return refs.map((d) => ({
      line: d >= len ? 1 : 2,
      text:
        d >= len
          ? d + " ≥ " + len + "，越界。"
          : base + " + " + d + " = " + (base + d),
      cells: [
        "基址 " + base,
        "长度 " + len,
        "偏移 " + d,
        d >= len ? "越界" : "物理地址 " + (base + d),
      ],
      active: [3],
    }));
  },
};
const state: Lab = {
  id: "os-states",
  lesson: "os-state",
  title: "进程状态转换",
  hint: "从就绪开始。依次输入事件编号，1 调度、2 时间片到、3 等待 I/O、4 I/O 完成、5 退出。非法事件仅提示，不改变状态。",
  initial: "1 3 4 1 2 1 5",
  random: () => (rand(2) ? "1 2 1 3 4 1 5" : "1 3 1 4 1 5"),
  code: [
    "调度：就绪 → 运行",
    "时间片到：运行 → 就绪",
    "主动等待：运行 → 阻塞",
    "事件到达：阻塞 → 就绪",
    "退出：运行 → 终止",
  ],
  complexity: "单次状态转换 O(1)。",
  run(input) {
    const [events] = groups(input, 1);
    const cells = ["就绪", "运行", "阻塞", "终止"];
    const from = [0, 1, 1, 2, 1],
      to = [1, 0, 2, 0, 3];
    let s = 0;
    return events.map((e) => {
      check(e >= 1 && e <= 5);
      const prev = s,
        valid = s === from[e - 1];
      if (valid) s = to[e - 1];
      return {
        line: e - 1,
        text: valid
          ? cells[prev] + " → " + cells[s]
          : "当前为" + cells[s] + "，该事件要求" + cells[from[e - 1]] + "。",
        cells,
        active: [s],
        vars: { 事件: e },
      };
    });
  },
};
const sem: Lab = {
  id: "os-sem",
  lesson: "os-pv",
  title: "记录型信号量",
  hint: "初值；操作序列。1 表示新进程执行 P，0 表示外部进程执行 V。按到达顺序唤醒。",
  initial: "1; 1 1 1 0 0 0",
  random: () => "1; " + sequence(10, 2),
  code: [
    "P：S 减 1，非负则通过",
    "若 S < 0，进程入队阻塞",
    "V：S 加 1",
    "若 S ≤ 0，唤醒队首",
  ],
  complexity: "队列用数组展示，移除队首 O(n)，队列空间 O(n)。",
  run(input) {
    const [params, events] = groups(input, 2);
    check(params.length === 1);
    let s = params[0],
      id = 0;
    const queue: string[] = [];
    return events.map((e) => {
      check(e <= 1);
      let line: number, text: string;
      if (e) {
        const name = "P" + ++id;
        s--;
        if (s < 0) {
          line = 1;
          queue.push(name);
          text = name + " 等待资源。";
        } else {
          line = 0;
          text = name + " 成功通过。";
        }
      } else {
        s++;
        if (s <= 0) {
          line = 3;
          text = "唤醒 " + queue.shift() + "，已为它保留许可。";
        } else {
          line = 2;
          text = "新增一个可用许可。";
        }
      }
      return {
        line,
        text,
        cells: ["S=" + s, ...queue],
        vars: { 等待人数: queue.length },
      };
    });
  },
};
const tlb: Lab = {
  id: "os-tlb",
  lesson: "os-page",
  title: "快表 TLB 与访存次数",
  hint: "页大小、快表容量（1～10 项）；单级页表的框号；合法虚拟地址序列。全相联 LRU，初始快表为空，全部页驻留，忽略数据缓存。",
  initial: "1024 2; 4 7 1; 0 1030 1 2048 1024",
  random: () => "256 2; 2 1 0 3; " + sequence(10, 1024),
  code: [
    "分解地址并查 TLB",
    "未命中，访问一次主存查页表",
    "更新最近使用顺序并按需淘汰",
    "按物理地址访问数据",
  ],
  complexity: "每次查找最多扫描 k 个快表项，时间 O(k)，额外空间 O(k)。",
  run(input) {
    const [params, map, refs] = groups(input, 3);
    const [size, k] = params;
    check(
      params.length === 2 &&
        size > 0 &&
        Number.isInteger(Math.log2(size)) &&
        k >= 1 &&
        k <= 10,
    );
    check(
      refs.every((a) => a < size * map.length),
      "逻辑地址超出页表范围。",
    );
    const cache: number[] = [],
      frames: Frame[] = [];
    const cells = () =>
      cache.length ? cache.map((p) => "页" + p + " → 框" + map[p]) : ["空"];
    let accesses = 0,
      hits = 0;
    for (const a of refs) {
      const p = Math.floor(a / size),
        d = a % size;
      const i = cache.indexOf(p);
      frames.push({
        line: 0,
        text:
          "地址 " +
          a +
          "，页 " +
          p +
          "，偏移 " +
          d +
          "。" +
          (i < 0 ? "快表未命中。" : "快表命中。"),
        cells: cells(),
        active: i < 0 ? [] : [i],
      });
      if (i < 0) {
        accesses++;
        frames.push({
          line: 1,
          text: "查主存页表，页框号 " + map[p] + "。页面已驻留，不发生缺页。",
          cells: cells(),
        });
      } else {
        hits++;
        cache.splice(i, 1);
      }
      cache.unshift(p);
      const victim = cache.length > k ? cache.pop() : undefined;
      frames.push({
        line: 2,
        text:
          "最近访问项移到最左侧。" +
          (victim === undefined ? "" : "淘汰页 " + victim + " 的映射。"),
        cells: cells(),
        active: [0],
      });
      accesses++;
      frames.push({
        line: 3,
        text:
          "访问物理地址 " +
          map[p] * size +
          " + " +
          d +
          " = " +
          (map[p] * size + d),
        cells: cells(),
        active: [0],
        vars: { 累计访存: accesses, 快表命中: hits },
      });
    }
    return frames;
  },
};
export const labs: Lab[] = [
  state,
  ...["FCFS", "SJF", "SRTF", "HRRN", "RR", "Priority"].map(schedule),
  sem,
  bank,
  fit(false),
  fit(true),
  page,
  tlb,
  segment,
  ...["FIFO", "LRU", "OPT", "CLOCK"].map(replace),
  ...["FCFS", "SSTF", "SCAN", "C-SCAN"].map(disk),
];
