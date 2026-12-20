import type { Lab, Frame } from "./model";
type Cells = Frame["cells"];
function check(cond: boolean, msg = "请按提示检查输入格式、范围和个数。") {
  if (!cond) throw new Error(msg);
}
function numbers(s: string, max = 16) {
  check(s.length <= 200);
  const t = s.trim().split(/[ ,，]+/);
  check(
    t.length <= max && t.every((v) => /^-?\d{1,3}$/.test(v)),
    "输入 1 至 " + max + " 个整数，范围 −999 到 999。",
  );
  return t.map(Number);
}
function random(n = 6) {
  return Array.from({ length: n }, () => Math.floor(20 * Math.random())).join(
    " ",
  );
}
function trace() {
  const frames: Frame[] = [];
  let comparisons = 0,
    moves = 0;
  function step(
    line: number,
    text: string,
    cells: Cells,
    active: number[] = [],
    vars: Frame["vars"] = {},
  ) {
    frames.push({
      line,
      text,
      cells: [...cells],
      active,
      vars,
      comparisons,
      moves,
    });
  }
  return {
    frames,
    step,
    compare: () => ++comparisons,
    move: (n = 1) => (moves += n),
  };
}
const arrHint = "空格分隔，1 至 16 个整数（−999 到 999）。";
function sort(mode: "insertion" | "bubble" | "selection"): Lab {
  const title = {
    insertion: "直接插入排序",
    bubble: "冒泡排序",
    selection: "简单选择排序",
  }[mode];
  return {
    id: "ds-lab-" + mode,
    lesson: mode === "insertion" ? "ds-insertion" : "ds-bubble",
    title,
    hint: arrHint + "按关键字比较计数，暂存和写回各算一次移动，交换算三次。",
    initial: "4 2 3 1",
    random: () => random(),
    complexity:
      (mode === "selection" ? "时间 Θ(n²)" : "最好 Θ(n)，最坏 Θ(n²)") +
      "，辅助空间 Θ(1)",
    code: {
      insertion: [
        "for i = 1 .. n-1",
        "  x = A[i]; j = i",
        "  while j > 0 && A[j-1] > x",
        "    A[j] = A[j-1]; j--",
        "  A[j] = x",
        "return A",
      ],
      bubble: [
        "for r = n-1 .. 1",
        "  changed = false",
        "  for j = 0 .. r-1: if A[j] > A[j+1]",
        "    swap(A[j], A[j+1]); changed = true",
        "  if !changed: break",
        "return A",
      ],
      selection: [
        "for i = 0 .. n-2",
        "  k = i",
        "  for j = i+1 .. n-1: if A[j] < A[k]",
        "    k = j",
        "  if k != i: swap(A[i], A[k])",
        "return A",
      ],
    }[mode],
    run(s) {
      const a = numbers(s),
        t = trace();
      t.step(0, "准备按升序排列。", a);
      for (let i = 1; i < a.length; i++) {
        if (mode === "insertion") {
          let j = i;
          const x = a[i];
          t.move();
          t.step(1, "暂存待插入元素。", a, [j], { x, j });
          while (j > 0) {
            t.compare();
            t.step(2, "比较左邻与暂存值。", a, [j - 1], { x, j });
            if (a[j - 1] <= x) break;
            a[j] = a[j - 1];
            j--;
            t.move();
            t.step(
              3,
              "左邻较大，向右复制，空位左移。",
              a.map((v, k) => (k === j ? "□" : v)),
              [j],
              { x, j },
            );
          }
          a[j] = x;
          t.move();
          t.step(4, "填回空位。", a, [j], { x, j });
        } else if (mode === "bubble") {
          let changed = false;
          const r = a.length - i;
          t.step(1, "开始新一趟。", a, [r], { r });
          for (let j = 0; j < r; j++) {
            t.compare();
            t.step(2, "检查相邻元素是否逆序。", a, [j, j + 1], { j, r });
            if (a[j] > a[j + 1]) {
              [a[j], a[j + 1]] = [a[j + 1], a[j]];
              changed = true;
              t.move(3);
              t.step(3, "交换逆序对。", a, [j, j + 1], { j, r });
            }
          }
          t.step(
            4,
            changed ? "本趟最大值已就位。" : "未交换，提前结束。",
            a,
            [r],
            { r },
          );
          if (!changed) break;
        } else {
          let k = i - 1;
          t.step(1, "未排序区首项暂作最小值。", a, [k], { k });
          for (let j = i; j < a.length; j++) {
            t.compare();
            t.step(2, "与当前最小值比较。", a, [j, k], { k, j });
            if (a[j] < a[k]) {
              k = j;
              t.step(3, "更新最小值下标。", a, [k], { k });
            }
          }
          if (k !== i - 1) {
            [a[i - 1], a[k]] = [a[k], a[i - 1]];
            t.move(3);
            t.step(4, "将最小值放到未排序区首位。", a, [i - 1, k]);
          }
        }
      }
      t.step(5, "排序完成。", a);
      return t.frames;
    },
  };
}
function edit(insert: boolean): Lab {
  return {
    id: "ds-lab-" + (insert ? "add" : "remove"),
    lesson: "ds-array",
    title: insert ? "顺序表插入" : "顺序表删除",
    hint:
      "先输入位序" +
      (insert ? "和新值（默认有空位）" : "") +
      "，其余为原表。" +
      arrHint,
    initial: insert ? "2 7 3 5 9" : "2 3 5 9",
    random: () => (insert ? "3 15 " : "3 ") + random(),
    complexity: "最坏时间 Θ(n)，辅助空间 Θ(1)",
    code: insert
      ? ["p = i-1", "for j = n .. p+1: A[j] = A[j-1]", "A[p] = x; n++"]
      : [
          "p = i-1; x = A[p]",
          "for j = p .. n-2: A[j] = A[j+1]",
          "n--; return x",
        ],
    run(s) {
      const a = numbers(s, insert ? 18 : 17),
        p = a.shift()! - 1;
      const x = insert ? a.shift() : a[p];
      check(
        a.length >= 1 && p >= 0 && p < a.length + Number(insert),
        "请输入有效位序及非空原表。",
      );
      const t = trace(),
        cells: Cells = [...a];
      if (insert) cells.push("□");
      else cells[p] = "□";
      t.step(
        0,
        insert ? "预留末尾空位。" : "取出 " + x + "，留下空位。",
        cells,
        [p],
        { p, x: x! },
      );
      for (
        let j = insert ? a.length : p;
        insert ? j > p : j < a.length - 1;
        j += insert ? -1 : 1
      ) {
        const k = j + (insert ? -1 : 1);
        cells[j] = cells[k];
        cells[k] = "□";
        t.move();
        t.step(1, insert ? "后移一项。" : "前移一项。", cells, [j, k], {
          p,
          j,
        });
      }
      if (insert) cells[p] = x!;
      else cells.pop();
      t.step(
        2,
        insert
          ? "写入新值（不计入原元素移动）。"
          : "缩短表长，删除值为 " + x + "。",
        cells,
        insert ? [p] : [],
        { n: cells.length },
      );
      return t.frames;
    },
  };
}
function search(binary: boolean): Lab {
  return {
    id: "ds-lab-" + (binary ? "binary" : "linear"),
    lesson: "ds-binary",
    title: binary ? "折半查找" : "顺序查找",
    hint:
      "首数为目标，后接" +
      (binary ? "非降序" : "任意") +
      "数组。" +
      arrHint +
      "每轮关键字三路比较计一次。",
    initial: "8 2 4 7 9 11",
    random: () =>
      Math.floor(Math.random() * 20) +
      " " +
      numbers(random())
        .sort((a, b) => a - b)
        .join(" "),
    code: [
      "L = 0; R = n-1",
      binary ? "while L <= R: m = L + (R-L) / 2" : "while L <= R: m = L",
      "  if A[m] == x: return m",
      binary ? "  if A[m] < x: L = m+1; else: R = m-1" : "  L++",
      "return -1",
    ],
    complexity:
      (binary ? "最坏时间 Θ(log n)" : "最坏时间 Θ(n)") + "，辅助空间 Θ(1)",
    run(s) {
      const a = numbers(s, 17),
        x = a.shift()!,
        t = trace();
      check(
        a.length > 0 && (!binary || a.every((v, i) => !i || v >= a[i - 1])),
        "请给出目标和符合排序要求的非空数组。",
      );
      let L = 0,
        R = a.length - 1;
      t.step(0, "确定初始范围。", a, [], { x, L, R });
      while (L <= R) {
        const m = binary ? Math.floor((L + R) / 2) : L;
        t.compare();
        t.step(1, "比较 " + a[m] + " 与 " + x + "。", a, [m], { x, L, R, m });
        if (a[m] === x) {
          t.step(2, "找到目标，下标为 " + m + "。", a, [m], { 结果: m });
          return t.frames;
        }
        if (!binary || a[m] < x) L = m + 1;
        else R = m - 1;
        t.step(
          3,
          "排除不可能的位置。",
          a,
          a.map((_, i) => i).filter((i) => i >= L && i <= R),
          { L, R },
        );
      }
      t.step(4, "区间已空，查找失败。", a, [], { 结果: -1 });
      return t.frames;
    },
  };
}
const list: Lab = {
  id: "ds-lab-list",
  lesson: "ds-list",
  title: "链表指针改写",
  hint:
    "输入前驱位序、新值、原链各值。" +
    arrHint +
    "各格表示一个结点及其后继编号，X 是新结点。",
  initial: "1 7 3 5 9",
  random: () => "2 8 " + random(),
  complexity: "已知前驱时，插入时间和辅助空间均为 Θ(1)",
  code: ["s = new Node(x)", "s->next = p->next", "p->next = s"],
  run(s) {
    const a = numbers(s, 18),
      p = a.shift()! - 1,
      x = a.shift();
    check(p >= 0 && p < a.length, "前驱必须是原链内的结点。");
    const next = a.map((_, i) => (i === a.length - 1 ? "NULL" : String(i + 2)));
    next.push("未设");
    const cells = () =>
      [...a, x].map(
        (v, i) => (i === a.length ? "X" : i + 1) + "(" + v + ")→" + next[i],
      );
    const t = trace();
    t.step(0, "创建新结点 X，编号表示身份，括号内为数据。", cells(), [
      p,
      a.length,
    ]);
    next[a.length] = next[p];
    t.move();
    t.step(1, "X 保存旧后继，原链仍可完整走通。", cells(), [a.length]);
    next[p] = "X";
    t.move();
    t.step(2, "前驱改指 X。沿箭头读，结点在内存中不必移动。", cells(), [p]);
    return t.frames;
  },
};
function container(stack: boolean): Lab {
  return {
    id: "ds-lab-" + (stack ? "stack" : "queue"),
    lesson: stack ? "ds-stack" : "ds-basic-queue",
    title: stack ? "栈的压入与弹出" : "队列的入队与出队",
    hint:
      "数字表示加入，字母 x 表示取出，以空格分隔，至多 30 步。左侧为" +
      (stack ? "栈底。" : "队首。"),
    initial: "1 2 x 3 x x",
    random: () => random(3) + " x " + random(2) + " x x",
    complexity: "链式实现每步时间 Θ(1)（队列持有两端指针），容器空间 O(n)",
    code: [
      "init()",
      "if number: " + (stack ? "push(v)" : "enqueue(v)"),
      "else if empty: reject",
      "else: output(" + (stack ? "pop()" : "dequeue()") + ")",
    ],
    run(s) {
      check(s.length <= 200);
      const ops = s.trim().split(/\s+/),
        a: number[] = [],
        out: number[] = [],
        t = trace();
      check(ops.length <= 30);
      t.step(0, "初始化。", ["空"]);
      for (const op of ops) {
        const take = op === "x",
          fail = take && !a.length;
        if (!take) a.push(numbers(op, 1)[0]);
        else if (!fail) out.push(stack ? a.pop()! : a.shift()!);
        if (!fail) t.move();
        t.step(
          fail ? 2 : take ? 3 : 1,
          fail
            ? "容器为空，拒绝取出。"
            : take
              ? "取出 " + out[out.length - 1]
              : "加入 " + op,
          a.length ? a : ["空"],
          a.length ? [take && !stack ? 0 : a.length - 1] : [],
          { 已输出: out.join(" ") || "无", 长度: a.length },
        );
      }
      return t.frames;
    },
  };
}
const kmp: Lab = {
  id: "ds-lab-kmp",
  lesson: "ds-kmp",
  title: "构造前缀表并匹配",
  hint: "模式串在前，空格后为主串。各 1 至 24 个英文字母，区分大小写。下标从 0 开始。",
  initial: "ababac ababababac",
  random: () =>
    "ababa " +
    random(16)
      .split(" ")
      .map((v) => (+v % 2 ? "a" : "b"))
      .join(""),
  complexity: "时间 Θ(m+n)，辅助空间 Θ(m)，m 为模式长度",
  code: [
    "pi[0] = 0; j = 0",
    "for i = 1 .. m-1: compare P[i], P[j]",
    "  if mismatch && j: j = pi[j-1]; retry",
    "  pi[i] = j += matched",
    "j = 0; for i = 0 .. n-1: compare S[i], P[j]",
    "  if mismatch && j: j = pi[j-1]; retry",
    "  j += matched",
    "  if j == m: return i-m+1",
    "return -1",
  ],
  run(s) {
    check(s.length <= 80 && /^[a-z]{1,24}\s+[a-z]{1,24}$/i.test(s.trim()));
    const [p, b] = s.trim().split(/\s+/),
      t = trace(),
      pi = [0];
    const table = () => p.split("").map((v, i) => v + "·" + (pi[i] ?? "—"));
    t.step(0, "模式字母后标记对应的 π 值。", table(), [0]);
    for (const build of [true, false]) {
      const str = build ? p : b;
      let j = 0;
      for (let i = build ? 1 : 0; i < str.length; i++) {
        const cells = () => (build ? table() : str.split(""));
        while (true) {
          const same = str[i] === p[j];
          t.compare();
          t.step(
            build ? 1 : 4,
            (build ? "建表" : "匹配") +
              "，比较 " +
              str[i] +
              " 与模式第 " +
              (j + 1) +
              " 个字符 " +
              p[j],
            cells(),
            build ? [i, j] : [i],
            { i, j },
          );
          if (same || !j) {
            j += Number(same);
            break;
          }
          j = pi[j - 1];
          t.step(
            build ? 2 : 5,
            "失配，保留长度 " + j + "，当前字符重新比较。",
            cells(),
            [i],
            { i, j },
          );
        }
        if (build) pi[i] = j;
        t.step(
          build ? 3 : 6,
          build ? "写入前缀长度。" : "已匹配长度 " + j,
          cells(),
          [i],
          { i, j },
        );
        if (!build && j === p.length) {
          t.step(
            7,
            "匹配起始下标 " + (i - j + 1),
            cells(),
            pi.map((_, k) => i - j + 1 + k),
            { 结果: i - j + 1 },
          );
          return t.frames;
        }
      }
    }
    t.step(8, "主串耗尽，未找到模式。", b.split(""), [], { 结果: -1 });
    return t.frames;
  },
};
function tree(order: 0 | 1 | 2): Lab {
  const title = ["先序", "中序", "后序"][order];
  const actions = ["visit(left)", "visit(right)"];
  actions.splice(order, 0, "emit(node)");
  return {
    id: "ds-lab-tree-" + order,
    lesson: "ds-tree",
    title: "二叉树" + title + "遍历",
    hint: "按完全二叉树槽位输入，以 # 表示空位。如 A B C # D 表示 D 是 B 的右孩子。最多 31 个字母或空位，以空格隔开。",
    initial: "A B C # D",
    random: () =>
      "A B C D E F G"
        .split(" ")
        .slice(0, 2 + Math.floor(Math.random() * 6))
        .join(" "),
    complexity: "遍历时间 Θ(n)，递归栈 Θ(h)，h 为树高",
    code: ["if node == NULL: return", ...actions, "return"],
    run(s) {
      check(s.length <= 120);
      const a = s.trim().split(/\s+/);
      check(
        a.length <= 31 &&
          a[0] !== "#" &&
          a.every(
            (v, i) =>
              /^[a-z#]$/i.test(v) &&
              (v === "#" || i === 0 || a[Math.floor((i - 1) / 2)] !== "#"),
          ),
        "请检查根及每个非空结点的父结点。",
      );
      const cells = a.map((v, i) => i + 1 + "·" + v);
      const result: string[] = [],
        t = trace();
      function visit(i: number, depth: number) {
        if (!a[i] || a[i] === "#") return;
        for (const [line, action] of actions.entries()) {
          if (action === "emit(node)") {
            result.push(a[i]);
            t.move();
          }
          const childIndex = action === "visit(left)" ? 2 * i + 1 : 2 * i + 2;
          const hasChild = a[childIndex] && a[childIndex] !== "#";
          t.step(
            line + 1,
            action === "emit(node)"
              ? "记录 " + a[i]
              : "检查" +
                  (action === "visit(left)" ? "左" : "右") +
                  "孩子，" +
                  (hasChild ? "递归进入 " + a[childIndex] : "空子树直接返回"),
            cells,
            [i],
            { 层: depth, 输出: result.join("") || "—" },
          );
          if (action !== "emit(node)" && hasChild) visit(childIndex, depth + 1);
        }
        t.step(4, "已完成以 " + a[i] + " 为根的子树。", cells, [i], {
          层: depth,
          输出: result.join(""),
        });
      }
      visit(0, 1);
      return t.frames;
    },
  };
}
function graph(bfs: boolean): Lab {
  return {
    id: bfs ? "ds-lab-bfs" : "ds-lab-dfs",
    lesson: "ds-bfs",
    title: bfs ? "广度优先遍历" : "深度优先遍历",
    hint: "首字母是起点，其余为无向边。用 A 至 Z 两字母写一条边，空格隔开，至多 40 条。按字母序访问可达顶点。",
    initial: "A AB AC BD CD DE",
    random: () =>
      "A AB AC BD CE " +
      ["EF", "DF", "DE", "BC", "BF"]
        .filter(() => Math.random() < 0.5)
        .join(" "),
    code: bfs
      ? [
          "mark(start); enqueue(start)",
          "while queue: u = dequeue()",
          "  for v in adj[u]: check seen[v]",
          "    if unseen: mark(v); d[v]=d[u]+1; enqueue(v)",
          "return order",
        ]
      : [
          "mark(u); push(u)",
          "for v in adj[u]: check seen[v]",
          "  if unseen: dfs(v)",
          "pop()",
          "return order",
        ],
    complexity: "邻接表已按序时，遍历时间 O(V+E)，辅助空间 O(V)",
    run(s) {
      check(s.length <= 200);
      const [root, ...edges] = s.trim().split(/\s+/);
      check(
        /^[A-Z]$/.test(root) &&
          edges.length <= 40 &&
          edges.every((e) => /^[A-Z]{2}$/.test(e) && e[0] !== e[1]),
      );
      const vertices = Array.from(new Set([root, ...edges.join("")])).sort();
      const adj = new Map(vertices.map((v) => [v, new Set<string>()]));
      for (const [u, v] of edges) {
        adj.get(u)!.add(v);
        adj.get(v)!.add(u);
      }
      const neighbors = (v: string) => Array.from(adj.get(v)!).sort();
      const order: string[] = [],
        pending: string[] = [],
        distance = new Map<string, number>();
      const t = trace();
      function step(line: number, msg: string, v: string) {
        t.step(
          line,
          msg,
          vertices.map((u) => u + "·" + (distance.get(u) ?? "—")),
          [vertices.indexOf(v)],
          {
            [bfs ? "队列" : "递归栈"]: pending.join(" ") || "空",
            发现顺序: order.join(""),
          },
        );
      }
      function discover(u: string, d: number) {
        distance.set(u, d);
        order.push(u);
        pending.push(u);
        t.move();
        step(
          bfs && d > 0 ? 3 : 0,
          "发现 " +
            u +
            "，圆点右侧为" +
            (bfs ? "距离" : "递归深度（起点为 0）") +
            "。",
          u,
        );
      }
      function visit(u: string, d: number) {
        discover(u, d);
        for (const v of neighbors(u)) {
          step(1, "查看 " + u + " 的邻居 " + v, v);
          if (!distance.has(v)) {
            step(2, "递归进入 " + v, v);
            visit(v, d + 1);
          }
        }
        pending.pop();
        step(3, "邻居处理完毕，返回。", u);
      }
      if (bfs) {
        discover(root, 0);
        while (pending.length) {
          const u = pending.shift()!;
          step(1, "取出队首 " + u, u);
          for (const v of neighbors(u)) {
            step(2, "查看 " + u + " 的邻居 " + v, v);
            if (!distance.has(v)) discover(v, distance.get(u)! + 1);
          }
        }
      } else visit(root, 0);
      step(4, "从 " + root + " 可达的顶点均已访问。", root);
      return t.frames;
    },
  };
}
const doubling: Lab = {
  id: "ds-lab-time",
  lesson: "ds-time",
  title: "翻倍循环计数",
  hint: "输入正整数上界 n，最大 1000000。每个格子记录一次进入循环时的 i。",
  initial: "20",
  random: () => String(Math.ceil(200 * Math.random()) || 1),
  code: ["i = 1", "while i <= n:", "  i = 2 * i", "return"],
  complexity: "时间 Θ(log n)（渐近），辅助空间 Θ(1)",
  run(s) {
    check(
      s.length <= 20 && /^\d{1,7}$/.test(s.trim()) && +s > 0 && +s <= 1000000,
    );
    const n = +s,
      t = trace(),
      a: number[] = [];
    let i = 1;
    t.step(0, "初始化计数器。", ["—"], [], { i, n });
    while (true) {
      t.compare();
      t.step(
        1,
        i <= n ? "条件成立。" : "条件失败。",
        a.length ? a : ["—"],
        [],
        { i, n },
      );
      if (i > n) break;
      a.push(i);
      i *= 2;
      t.move();
      t.step(2, "本轮进入值已记录，i 翻倍。", a, [a.length - 1], { i, n });
    }
    t.step(3, "循环结束，最后一次判断不执行循环体。", a, [], {
      次数: a.length,
    });
    return t.frames;
  },
};
export const labs: Lab[] = [
  doubling,
  edit(true),
  edit(false),
  list,
  container(true),
  container(false),
  kmp,
  tree(0),
  tree(1),
  tree(2),
  graph(true),
  graph(false),
  search(true),
  search(false),
  sort("insertion"),
  sort("bubble"),
  sort("selection"),
];
labs.push({
  id: "ds-lab-huffman",
  lesson: "ds-huffman",
  title: "哈夫曼合并成本",
  hint: "输入 2 至 16 个正整数权值（上限 999），空格分隔。格子代表候选树的根权。",
  initial: "2 3 6 8",
  random: () =>
    numbers(random())
      .map((n) => n + 1)
      .join(" "),
  complexity: "有序数组插入法时间 O(n²)，辅助空间 O(n)",
  code: [
    "sort(weights)",
    "while size > 1: take two smallest",
    "  insert_sorted(x+y); WPL += x+y",
    "return WPL",
  ],
  run(s) {
    const a = numbers(s).sort((x, y) => x - y);
    check(a.length >= 2 && a.every((v) => v > 0));
    let w = 0;
    const frames: Frame[] = [
      { line: 0, cells: [...a], text: "按权值从小到大排列。" },
    ];
    while (a.length > 1) {
      frames.push({
        line: 1,
        cells: [...a],
        active: [0, 1],
        text: "挑出权值最小的两棵树。",
      });
      const x = a.shift()!,
        y = a.shift()!;
      let j = 0;
      while (j < a.length && a[j] < x + y) j++;
      a.splice(j, 0, x + y);
      w += x + y;
      frames.push({
        line: 2,
        cells: [...a],
        active: [j],
        text: x + " + " + y + " = " + (x + y) + "，新树按序放回。",
        vars: { WPL: w },
      });
    }
    frames.push({
      line: 3,
      cells: a,
      text: "最后一格为根权。合并成本合计 " + w + "。",
      vars: { WPL: w },
    });
    return frames;
  },
});
labs.push({
  id: "ds-lab-dijkstra",
  lesson: "ds-dijkstra",
  title: "Dijkstra 有向最短路",
  hint: "先写起点，再写有向边。AB7 表示 A 到 B 权为 7。顶点限 A 至 Z，权值 0 至 999，最多 40 条边。",
  initial: "A AB7 AC2 CB3",
  random: () =>
    "A " + ["AB", "AC", "CB", "BD", "CD"].map((e) => e + random(1)).join(" "),
  complexity: "线性扫描选点，时间 O(V²+E)，额外距离与标记空间 O(V)",
  code: [
    "d[start]=0; others=∞",
    "u = nearest unsettled; settle(u)",
    "for edge (u,v,w): relax(v,d[u]+w)",
    "return d",
  ],
  run(s) {
    check(s.length <= 300);
    const [root, ...es] = s.trim().split(/\s+/);
    check(
      /^[A-Z]$/.test(root) &&
        es.length <= 40 &&
        es.every((e) => /^[A-Z]{2}\d{1,3}$/.test(e)),
    );
    const nodes = Array.from(
      new Set([root, ...es.map((e) => e.slice(0, 2)).join("")]),
    ).sort();
    const edges = nodes.map((v) =>
      es
        .filter((e) => e[0] === v)
        .map((e) => [nodes.indexOf(e[1]), +e.slice(2)]),
    );
    const d = nodes.map((v) => (v === root ? 0 : Infinity)),
      fixed = new Set<number>(),
      frames: Frame[] = [];
    function step(line: number, text: string, active: number[] = []) {
      frames.push({
        line,
        text,
        cells: nodes.map(
          (v, i) =>
            v + "·" + (isFinite(d[i]) ? d[i] : "∞") + (fixed.has(i) ? "✓" : ""),
        ),
        active,
      });
    }
    step(0, "标记起点，其余距离未知。");
    while (true) {
      let u = -1;
      for (let i = 0; i < d.length; i++)
        if (!fixed.has(i) && d[i] < (u < 0 ? Infinity : d[u])) u = i;
      if (u < 0) break;
      fixed.add(u);
      step(1, "确定 " + nodes[u] + " 的距离。", [u]);
      for (const [v, w] of edges[u]) {
        const improved = d[u] + w < d[v];
        if (improved) d[v] = d[u] + w;
        step(
          2,
          "经 " +
            nodes[u] +
            " 到 " +
            nodes[v] +
            " 代价为 " +
            d[u] +
            " + " +
            w +
            (improved ? "，更新标签。" : "，无需更新。"),
          [v],
        );
      }
    }
    step(3, "勾号表示已确定，∞ 表示不可达。");
    return frames;
  },
});
