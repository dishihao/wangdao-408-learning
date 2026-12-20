import type { Lab, Frame } from "./model";
function numbers(input: string, min = 1, max = 16) {
  const parts = input.trim().split(/[\s,，]+/);
  if (
    parts.length < min ||
    parts.length > max ||
    !parts.every((s) => /^-?\d{1,3}$/.test(s))
  )
    throw Error("请输入规定数量的整数，每个在 −999 至 999 之间");
  return parts.map(Number);
}
const sample = (n = 8, limit = 30) =>
  Array.from({ length: n }, () => Math.floor(Math.random() * limit)).join(" ");
function sortLab(
  id: number,
  title: string,
  code: string[],
  complexity: string,
): Lab {
  return {
    id: "lab-sort-" + id,
    lesson: "ds-case-" + id,
    title,
    code,
    complexity,
    initial: "5 2 7 2 9 1 4",
    random: () => sample(),
    hint: "输入 1 至 16 个整数（−999 至 999），用空格分隔。高亮标出本步涉及的位置。",
    run(input) {
      const a = numbers(input),
        frames: Frame[] = [];
      const show = (line: number, text: string, ...active: number[]) =>
        frames.push({ line, text, active, cells: [...a] });
      function swap(i: number, j: number) {
        [a[i], a[j]] = [a[j], a[i]];
      }
      show(0, "从左向右观察待排数组。");
      function quick(lo: number, hi: number) {
        if (lo >= hi) return;
        const pivot = a[hi];
        let k = lo;
        show(0, `区间 [${lo}, ${hi}]，选末项 ${pivot} 为枢轴。`, hi);
        for (let j = lo; j < hi; j++) {
          if (a[j] < pivot) {
            swap(j, k);
            show(1, `将 ${a[k]} 收入小于 ${pivot} 的左区。`, k, j);
            k++;
          } else show(1, `${a[j]} 不小于 ${pivot}，保留在右区。`, j, hi);
        }
        swap(k, hi);
        show(2, `枢轴 ${pivot} 固定在下标 ${k}。`, k);
        quick(lo, k - 1);
        quick(k + 1, hi);
      }
      function sink(i: number, n: number) {
        while (2 * i + 1 < n) {
          let j = 2 * i + 1;
          if (j + 1 < n && a[j + 1] > a[j]) j++;
          if (a[i] >= a[j]) break;
          swap(i, j);
          show(1, `在前 ${n} 项中把较大孩子提到下标 ${i}。`, i, j);
          i = j;
        }
      }
      function merge(lo: number, end: number) {
        if (end - lo < 2) return;
        const mid = Math.floor((lo + end) / 2);
        merge(lo, mid);
        merge(mid, end);
        const src = a.slice(lo, end);
        let i = 0,
          j = mid - lo;
        show(
          0,
          `归并 [${lo}, ${mid}) 和 [${mid}, ${end})，先备份两段。`,
          lo,
          mid,
        );
        for (let k = lo; k < end; k++) {
          const left = j === src.length || (i < mid - lo && src[i] <= src[j]);
          a[k] = left ? src[i++] : src[j++];
          show(
            1,
            `取备份${left ? "左" : "右"}段的 ${a[k]}，写回下标 ${k}。`,
            k,
          );
        }
        show(2, `区间 [${lo}, ${end}) 已有序。`, lo, end - 1);
      }
      if (id === 41) quick(0, a.length - 1);
      else if (id === 43) {
        for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--)
          sink(i, a.length);
        show(0, "大根堆建成。", 0);
        for (let i = a.length - 1; i > 0; i--) {
          swap(0, i);
          show(2, `最大值 ${a[i]} 归位，堆缩至 ${i} 项。`, i);
          sink(0, i);
        }
      } else merge(0, a.length);
      show(3, "全部元素已按非降序排列。");
      return frames;
    },
  };
}
export const newLabs: Lab[] = [
  sortLab(
    41,
    "快速排序 · 末项划分",
    ["选末项为枢轴", "扫描并扩展小值区", "放置枢轴，递归两侧", "返回"],
    "平均 O(n log n)，最坏 O(n²)，不稳定",
  ),
  sortLab(
    43,
    "堆排序 · 建堆与下沉",
    [
      "自底向上建大根堆",
      "与较大孩子交换并继续下沉",
      "堆顶换至堆尾并缩堆",
      "返回",
    ],
    "O(n log n)，原地，不稳定",
  ),
  sortLab(
    44,
    "两路归并 · 稳定回填",
    ["递归拆分，备份两个有序段", "取较小项，相等取左", "结束本段归并", "返回"],
    "O(n log n)，辅助数组 O(n)，稳定",
  ),
  {
    lesson: "co-case-18",
    id: "lab-writeback",
    title: "两路 LRU 与脏行写回",
    hint: "同一组内的 1 至 16 次访问，正数读，负数写，块号为绝对值 1 至 999。写分配，左侧最久未用。",
    initial: "-1 2 1 3 4",
    random: () =>
      sample()
        .split(" ")
        .map((x) => ((+x % 4) + 1) * (Math.random() < 0.5 ? 1 : -1))
        .join(" "),
    complexity: "固定两路，每次访问 O(1)",
    code: [
      "查找命中行",
      "未命中时选空位或淘汰最旧行",
      "更新脏位和最近使用次序",
    ],
    run(raw) {
      const cache: { key: number; dirty: boolean }[] = [];
      let hits = 0,
        writes = 0;
      const out: Frame[] = [];
      for (const x of numbers(raw)) {
        if (!x) throw Error("块号不能为零");
        const key = Math.abs(x),
          idx = cache.findIndex((r) => r.key === key);
        const cells = () => cache.map((r) => r.key + (r.dirty ? " 脏" : " 净"));
        out.push({
          line: 0,
          cells: cells(),
          text: (x < 0 ? "写" : "读") + key + (idx < 0 ? "，未命中" : "，命中"),
        });
        if (idx >= 0) hits++;
        if (idx < 0 && cache.length === 2) {
          const v = cache.shift()!;
          if (v.dirty) writes++;
          out.push({
            line: 1,
            cells: cells(),
            text: "淘汰 " + v.key + (v.dirty ? "，写回下层" : "，无需写回"),
          });
        }
        const r = idx < 0 ? { key, dirty: false } : cache.splice(idx, 1)[0];
        r.dirty ||= x < 0;
        cache.push(r);
        out.push({
          line: 2,
          cells: cells(),
          text: "最近使用的块移到右端。",
          active: [cache.length - 1],
          vars: { 命中: hits, 写回: writes },
        });
      }
      return out;
    },
  },
  {
    lesson: "os-case-20",
    id: "lab-working-set",
    title: "滑动窗口与工作集",
    hint: "首项为窗口长度 1 至 16，其后是 1 至 16 个非负页号，按最近引用去重。",
    initial: "5 2 3 2 4 3",
    random: () => "4 " + sample(10, 6),
    code: ["窗口右移，丢弃过期引用", "计算窗口内不同页数"],
    complexity: "直接扫描窗口 O(nw)",
    run(raw) {
      const [w, ...a] = numbers(raw, 2, 17);
      if (w < 1 || w > 16 || a.some((x) => x < 0))
        throw Error("检查窗口和页号");
      return a.flatMap((x, i) => {
        const cells = a.slice(Math.max(0, i - w + 1), i + 1),
          pages = [...new Set(cells)];
        return [
          {
            line: 0,
            cells,
            active: [cells.length - 1],
            text: "访问页 " + x + "，保留最近 " + w + " 次引用。",
          },
          {
            line: 1,
            cells: pages,
            text: "同一页只计一次。",
            vars: { 工作集大小: pages.length },
          },
        ] as Frame[];
      });
    },
  },
  {
    lesson: "net-case-21",
    id: "lab-learn",
    title: "交换机学习与转发",
    hint: "四端口同一 VLAN。每项如 1AB 表示端口 1 收到 A 发给 B 的帧。空格分隔，最多 16 帧，主机 A 至 Z，不计老化。",
    initial: "1AB 3BA 2CA 1AC",
    random: () =>
      Array.from(
        { length: 6 },
        () =>
          ["1AB", "3BA", "2CA", "1AC", "4DB"][Math.floor(Math.random() * 5)],
      ).join(" "),
    code: ["按入端口学习源地址", "查目的表项并选择出口"],
    complexity: "固定四端口，每帧 O(1)",
    run(raw) {
      const a = raw.trim().toUpperCase().split(/\s+/);
      if (
        a.length > 16 ||
        a.some((t) => !/^[1-4][A-Z]{2}$/.test(t) || t[1] === t[2])
      )
        throw Error("请输入 1 至 16 个合法帧，源和目的需不同");
      const map = new Map<string, string>();
      return a.flatMap(([port, src, dst]) => {
        map.set(src, port);
        const cells = [...map].map(([k, v]) => k + " → " + v),
          out = map.get(dst);
        return [
          { line: 0, cells, text: "学习 " + src + " 在端口 " + port },
          {
            line: 1,
            cells,
            text:
              out === port
                ? "目的在入端口，过滤。"
                : out
                  ? "单播到端口 " + out
                  : "未知目的，泛洪至 " +
                    ["1", "2", "3", "4"].filter((x) => x !== port).join("、"),
          },
        ];
      });
    },
  },
];
