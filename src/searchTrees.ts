import type { Lesson, Lab, Frame } from "./model";
const prefix = "ds-search-";
const bst = prefix + "bst",
  avl = prefix + "avl",
  hash = prefix + "hash",
  probe = prefix + "probe",
  cost = prefix + "cost",
  asl = prefix + "asl";
function check(
  ok: unknown,
  msg = "请输入 1～20 个 0～999 的整数。",
): asserts ok {
  if (!ok) throw Error(msg);
}
const random = (n = 40) => Math.floor(Math.random() * n);
const nums = (s: string) => {
  const list = s.trim().split(/[，,\s]+/);
  check(list.length <= 20 && list.every((x) => /^\d{1,3}$/.test(x)));
  return list.map(Number);
};
type Branch = { node?: Tree };
type Tree = { key: number; left: Branch; right: Branch; h: number };
const height = (p: Branch) => p.node?.h ?? 0;
const diff = (x: Tree) => height(x.left) - height(x.right);
function update(x: Tree) {
  x.h = Math.max(height(x.left), height(x.right)) + 1;
}
// Each branch acts as a mutable parent link, also for the root.
function treeLab(balance: boolean): Lab {
  const lesson = balance ? avl : bst;
  return {
    lesson,
    id: lesson + "-lab",
    title: balance ? "AVL 插入与四种旋转" : "二叉排序树插入与删除",
    hint:
      "按序插入 0～999 的整数，用空格分隔。重复键跳过。格内依次为结点、左孩子和右孩子。" +
      (balance ? "BF 是左高减右高。" : "可在分号后列出要依次删除的键。"),
    initial: balance ? "30 10 20 50 40 60" : "40 20 60 50 70 55;40 60",
    random: () => {
      const a = Array.from({ length: 7 }, () => random());
      return a.join(" ") + (balance ? "" : ";" + a[0]);
    },
    code: [
      "从根开始",
      "比较并沿对应分支下降",
      "在空位插入叶子",
      "跳过重复键或不存在的键",
      ...(balance
        ? ["回溯更新高度并检查平衡因子", "右旋：左孩子上升", "左旋：右孩子上升"]
        : [
            "找右子树最左结点作为后继",
            "后继值填入原位，用其右孩子接替后继",
            "用唯一孩子或空链接接替当前结点",
          ]),
      "输出中序序列",
    ],
    complexity:
      "单次操作时间 O(h)，递归栈 O(h)，h 为树高。" +
      (balance ? "AVL 维护 h = O(log n)。" : "单链状时 h = n。") +
      "不含生成整树快照的开销。",
    run(input) {
      const parts = input.split(/[;；]/);
      check(
        parts.length === 1 || (!balance && parts.length === 2),
        "请检查分号数量。",
      );
      const root: Branch = {},
        frames: Frame[] = [];
      let comparisons = 0;
      function emit(line: number, text: string, active?: Tree) {
        const cells: string[] = [],
          order: number[] = [],
          hot: number[] = [];
        function walk(p: Branch) {
          const x = p.node;
          if (!x) return;
          if (x === active) hot.push(cells.length);
          cells.push(
            x.key +
              " → (" +
              (x.left.node?.key ?? "∅") +
              ", " +
              (x.right.node?.key ?? "∅") +
              ")",
          );
          walk(x.left);
          order.push(x.key);
          walk(x.right);
        }
        walk(root);
        frames.push({
          text,
          line,
          cells: cells.length ? cells : ["空树"],
          active: hot,
          comparisons,
          vars: {
            根: root.node?.key ?? "∅",
            中序: order.join(" ") || "∅",
            ...(balance && line === 4 && active ? { BF: diff(active) } : {}),
          },
        });
      }
      function rotate(p: Branch, dir: "left" | "right") {
        const x = p.node!,
          other = dir === "left" ? "right" : "left",
          y = x[other].node!;
        x[other].node = y[dir].node;
        y[dir].node = x;
        p.node = y;
        update(x);
        update(y);
        emit(
          dir === "left" ? 6 : 5,
          "在 " +
            x.key +
            " 处" +
            (dir === "left" ? "左" : "右") +
            "旋，" +
            y.key +
            " 成为这棵子树的新根。",
          y,
        );
      }
      function insert(p: Branch, k: number) {
        const x = p.node;
        if (!x) {
          p.node = { key: k, left: {}, right: {}, h: 1 };
          emit(2, "插入 " + k + "。", p.node);
          return;
        }
        comparisons++;
        if (k === x.key) {
          emit(3, k + " 已存在。", x);
          return;
        }
        emit(
          1,
          k +
            (k < x.key ? " < " : " > ") +
            x.key +
            "，向" +
            (k < x.key ? "左" : "右") +
            "。",
          x,
        );
        insert(k < x.key ? x.left : x.right, k);
        if (!balance) return;
        update(x);
        const b = diff(x);
        let type = "";
        if (b > 1) type = diff(x.left.node!) < 0 ? "LR" : "LL";
        if (b < -1) type = diff(x.right.node!) > 0 ? "RL" : "RR";
        emit(
          4,
          x.key +
            " 的 BF = " +
            height(x.left) +
            " − " +
            height(x.right) +
            " = " +
            b +
            (type ? "，出现 " + type + " 失衡。" : "，平衡。"),
          x,
        );
        if (type === "LR") rotate(x.left, "left");
        if (type === "RL") rotate(x.right, "right");
        if (type) rotate(p, b > 0 ? "right" : "left");
      }
      function remove(p: Branch, k: number) {
        const x = p.node;
        if (!x) {
          emit(3, "未找到 " + k + "，无需删除。");
          return;
        }
        comparisons++;
        emit(
          1,
          "目标 " +
            k +
            (k === x.key
              ? " 与当前键相同。"
              : k < x.key
                ? " 更小，往左。"
                : " 更大，往右。"),
          x,
        );
        if (k !== x.key) {
          remove(k < x.key ? x.left : x.right, k);
          return;
        }
        if (!x.left.node || !x.right.node) {
          p.node = x.left.node ?? x.right.node;
          emit(
            6,
            "移除 " + k + "，原链接改指向 " + (p.node?.key ?? "空") + "。",
            p.node,
          );
          return;
        }
        let q = x.right;
        while (q.node!.left.node) {
          emit(4, "当前仍有左孩子，继续向左找。", q.node);
          q = q.node!.left;
        }
        emit(4, "后继是 " + q.node!.key + "，它没有左孩子。", q.node);
        x.key = q.node!.key;
        q.node = q.node!.right.node;
        emit(
          5,
          "替换原键 " + k + "，后继原位置接上 " + (q.node?.key ?? "空") + "。",
          x,
        );
      }
      emit(0, "初始为空树。比较次数按目标键与当前键比大小的次数计。");
      for (const k of nums(parts[0])) insert(root, k);
      if (parts.length > 1) for (const k of nums(parts[1])) remove(root, k);
      emit(7, "检查中序结果，所有键应严格递增。");
      return frames;
    },
  };
}
function hashLab(mode: "index" | "linear" | "chain" | "cost"): Lab {
  const lesson = { index: hash, linear: probe, chain: probe, cost }[mode];
  const chain = mode === "chain";
  return {
    id: lesson + "-" + mode,
    lesson,
    title: {
      index: "除留余数与桶分布",
      linear: "线性探测与回绕",
      chain: "拉链法尾插",
      cost: "逐一统计成功与失败探测次数",
    }[mode],
    hint:
      "分号前为表长 2～16，之后为互异键（0～999，最多 20 个）。" +
      (mode === "cost" ? "至少留一个空位，各初始地址等可能。" : ""),
    initial: "7; 6 13 20 1 2",
    random: () =>
      "9; " + [...new Set(Array.from({ length: 7 }, () => random()))].join(" "),
    code: [
      "所有槽置空",
      "地址 = 键 % 表长",
      ...(mode === "index"
        ? ["记录桶内的键"]
        : chain
          ? ["沿链比较已存键", "追加到链尾"]
          : ["遇到冲突则向后探测，末尾回绕", "在空位存入"]),
      ...(mode === "cost"
        ? [
            "从每个键的初址查到键本身",
            "从每个初址查到第一个空位",
            "分别求平均值",
          ]
        : []),
    ],
    complexity:
      mode === "index"
        ? "每个键取余 O(1)，保留所有桶需 O(m+n) 空间。"
        : chain
          ? "单次判重插入最坏 O(n)，空间 O(m+n)。"
          : "表长 m，单次探测最坏 O(m)，表空间 O(m)。" +
            (mode === "cost" ? "枚举全部初址最坏 O(m²)。" : ""),
    run(input) {
      const parts = input.split(/[;；]/);
      check(
        parts.length === 2 && /^\s*\d{1,2}\s*$/.test(parts[0]),
        "用分号隔开表长和关键字。",
      );
      const m = Number(parts[0]),
        keys = nums(parts[1]);
      check(m >= 2 && m <= 16, "表长限 2～16。");
      check(new Set(keys).size === keys.length, "请使用互异键。");
      check(
        mode === "index" ||
          chain ||
          keys.length <= m - (mode === "cost" ? 1 : 0),
        "空位不足，请增大表长或减少键。",
      );
      const table: number[][] = Array.from({ length: m }, () => []),
        frames: Frame[] = [];
      let comparisons = 0;
      function emit(
        line: number,
        text: string,
        i?: number,
        vars?: Frame["vars"],
      ) {
        frames.push({
          text,
          line,
          cells: table.map(
            (a, j) => j + "｜" + (a.join(chain ? "→" : ", ") || "∅"),
          ),
          active: i === undefined ? [] : [i],
          vars,
          comparisons,
        });
      }
      emit(
        0,
        "竖线左边是地址，右边是内容。比较次数只统计已有键与待查键的比较。",
      );
      for (const k of keys) {
        let i = k % m;
        emit(1, k + " 除以 " + m + "，余数是 " + i + "。", i);
        if (mode === "index") {
          table[i].push(k);
          emit(2, "该桶已分到 " + table[i].length + " 个键。", i);
          continue;
        }
        if (chain) {
          for (const old of table[i]) {
            comparisons++;
            emit(2, old + " 与 " + k + " 不同，继续。", i);
          }
        } else {
          while (table[i].length) {
            comparisons++;
            emit(
              2,
              i + " 号槽已有 " + table[i][0] + "，移至 " + ((i + 1) % m) + "。",
              i,
            );
            i = (i + 1) % m;
          }
        }
        table[i].push(k);
        emit(3, "存入键 " + k + "。", i);
      }
      if (mode === "cost") {
        let success = 0,
          fail = 0;
        for (const k of keys) {
          let n = 1;
          while (table[((k % m) + n - 1) % m][0] !== k) n++;
          success += n;
          comparisons += n;
          emit(
            4,
            "从 " + (k % m) + " 查找 " + k + "，共探测 " + n + " 次。",
            ((k % m) + n - 1) % m,
            { 成功累计: success },
          );
        }
        for (let start = 0; start < m; start++) {
          let n = 1;
          while (table[(start + n - 1) % m].length) n++;
          fail += n;
          comparisons += n - 1;
          emit(
            5,
            "从 " + start + " 查找不存在的键，含最后空位共探测 " + n + " 次。",
            (start + n - 1) % m,
            { 失败累计: fail },
          );
        }
        emit(
          6,
          "按槽访问次数计，成功时按已有键平均，失败时按初始地址平均。",
          undefined,
          { 成功: success + "/" + keys.length, 失败: fail + "/" + m },
        );
      }
      return frames;
    },
  };
}
const avg: Lab = {
  lesson: asl,
  id: asl + "-lab",
  title: "带权平均查找长度",
  hint: "每组写比较次数、访问频数，分号分组。最多 20 组，整数 1～999。",
  initial: "1 5;2 3;3 2",
  random: () => [1, 2, 3, 4].map((x) => x + " " + (1 + random(10))).join(";"),
  code: [
    "总次数 = 总频数 = 0",
    "总次数 += 比较次数 × 频数；累加频数",
    "返回总次数 / 总频数",
  ],
  complexity: "n 组数据遍历一次，时间 O(n)，累加器空间 O(1)。",
  run(input) {
    const rows = input.split(/[;；]/).map(nums);
    check(
      rows.length <= 20 &&
        rows.every((a) => a.length === 2 && a.every(Boolean)),
      "每组需两个正整数，共 1～20 组。",
    );
    let sum = 0,
      count = 0;
    const cells = rows.map((r) => r.join(" × ")),
      f: Frame[] = [{ line: 0, cells, text: "把每组实际比较次数相加。" }];
    rows.forEach(([n, w], i) => {
      sum += n * w;
      count += w;
      f.push({
        line: 1,
        cells,
        text: "第 " + (i + 1) + " 组贡献 " + n * w + " 次比较。",
        active: [i],
        vars: { 总次数: sum, 总频数: count },
      });
    });
    f.push({
      line: 2,
      cells,
      text: "平均每次访问比较 " + sum + "/" + count + " 次。",
      vars: { 平均: sum / count },
    });
    return f;
  },
};
export const labs: Lab[] = [
  avg,
  treeLab(false),
  treeLab(true),
  hashLab("index"),
  hashLab("linear"),
  hashLab("chain"),
  hashLab("cost"),
];
export const lessons: Lesson[] = [
  {
    id: asl,
    title: "平均查找长度",
    chapter: 7,
    goal: "区分比较次数、查找概率和平均代价。",
    before: "会计算加权平均数。",
    intro:
      "有些记录一天要查几十次，另一些一周只查一次。判断查找方法快不快，得把每种记录被访问的频率算进去。",
    analogy:
      "把常用工具放在第一层抽屉，即使抽屉总数没变，每天拉开的抽屉也会更少。",
    definition:
      "平均查找长度 ASL 是指定查找情形下，关键字比较次数的期望。成功与失败要分别确定样本和概率。",
    steps: [
      "列出每个可能目标。",
      "画出每个目标的比较路径，数出比较次数。",
      "将每条路径的长度乘以对应概率，再相加。",
    ],
    formula: String.raw`\mathrm{ASL}=\sum_i p_i C_i=\frac{\sum_i f_i C_i}{\sum_j f_j}`,
    derive:
      "目标 i 被访问 fᵢ 次，每次比较 Cᵢ 次，贡献 fᵢCᵢ 次比较。总比较次数除以总访问次数，就是一次访问的平均代价。",
    example:
      "顺序表从左向右比较。三项分别被成功查找 5、3、2 次，平均比较几次？",
    solution: [
      "三项的路径长度为 1、2、3。",
      "累计比较 5×1+3×2+2×3=17 次。",
      "共 10 次查找，所以平均为 1.7 次。",
    ],
    trap: "目标不等概率时，不能直接对路径长度取算术平均。",
    focus: "先写出概率空间，再标出次数。",
    summary: "ASL 体现长期平均成本，允许非整数。",
    related: ["ds-binary", bst, cost],
    quiz: [
      {
        id: asl + "-q",
        difficulty: 1,
        stem: "依次顺序查找三项，成功目标概率依次为 0.6、0.3、0.1。成功 ASL 为多少？",
        options: ["1.5", "2", "0.5", "3"],
        answer: 0,
        analysis: "从第一项开始比较。1×0.6+2×0.3+3×0.1=1.5。",
        reasons: [
          "按访问概率加权。",
          "错误假设等概率。",
          "误从第 0 次计数。",
          "这是最坏值。",
        ],
      },
    ],
  },
  {
    id: bst,
    title: "二叉排序树",
    chapter: 7,
    goal: "画出按序插入后的树，并删除有两个孩子的结点。",
    before: "认识根、左右子树和中序遍历。",
    intro:
      "查一个键时先和根比，小就去左边，大就去右边。能排除另一整边，是因为每层都遵守同一条大小规则。",
    analogy:
      "每个路口都有一个门牌号。更小的门牌全部在左岔路里，更大的全部在右岔路里。",
    definition:
      "这里约定键互异。二叉排序树可为空；任一结点左子树的所有键均小于本键，右子树的所有键均大于本键，左右子树各自也是二叉排序树。",
    steps: [
      "插入沿比较路径下降，到空指针处接上新叶。",
      "删除叶子时断开父链接；只有一个孩子时让父链接直接指向该孩子。",
      "若有两个孩子，取右子树最小键替换待删键，再删除原后继。它至多有一个右孩子。",
    ],
    formula: "h\\le n,\\qquad T_{\\mathrm{worst}}(h)=\\Theta(h)",
    derive:
      "树高按层数计。每次下降少一层，至多访问 h 个结点。最深结点恰需 h 次比较。递增插入时树可退化成 n 层。",
    example:
      "依次插入 40、20、60、50、70、55。用中序后继法删除 40，55 到哪里去？",
    solution: [
      "60 的左孩子是 50，50 的右孩子是 55。",
      "根有两个孩子，右子树最小键为 50，替换根键。",
      "原 50 的位置改接 55。中序得到 20、50、55、60、70。",
    ],
    trap: "只比较直接孩子不够，左子树最右端的键也必须小于根。",
    focus: "删除方法可能有多种，注意题目指定前驱还是后继。",
    summary: "局部改链接，保持全树中序严格递增。",
    related: ["ds-tree", avl, asl],
    quiz: [
      {
        id: bst + "-q",
        difficulty: 2,
        stem: "将 8、4、12、10、11 按序插入空二叉排序树，再用后继法删除 8。此后 12 的左孩子为谁？",
        options: ["10", "空", "11", "4"],
        answer: 2,
        analysis:
          "后继 10 替换 8，原 10 的右孩子 11 接到 12 的左侧，仍满足 10 < 11 < 12。",
        reasons: [
          "10 已经升为根。",
          "会遗失 11。",
          "11 接替原后继的位置。",
          "4 仍在根的左侧。",
        ],
      },
    ],
  },
  {
    id: avl,
    title: "AVL平衡树",
    chapter: 7,
    goal: "判断四种插入失衡并执行保持次序的旋转。",
    before: "会执行二叉排序树插入。",
    intro:
      "按升序插入时，普通排序树会越长越偏。AVL 在每次插入后沿原路向上检查，过度倾斜就把子树重新摆正。",
    analogy:
      "把排队报数的三个人排成前后两行，中间号码站到前面，另外两个站在他的左右后方。",
    definition:
      "AVL 是每个结点的左、右子树高度差绝对值都不超过 1 的二叉排序树。约定空树高度 0，平衡因子 BF 为左高减右高。",
    steps: [
      "从插入位置向上找最近的失衡祖先。",
      "从这个祖先沿插入路径看前两步。LL 右旋，RR 左旋。",
      "LR 先对左孩子左旋，再对祖先右旋；RL 先对右孩子右旋，再对祖先左旋。",
      "右旋时，原左孩子的右子树接到原根的左边。左旋镜像处理。最后重算高度。",
    ],
    formula: "N(0)=0,\\ N(1)=1,\\ N(h)=1+N(h-1)+N(h-2)\\ (h\\ge2)",
    derive:
      "高度为 h 的树，较高子树必须有 h−1 层。要使结点数最少，另一边可降到 h−2 层，再加根。最少结点数至少每两层翻倍，所以高度为 O(log n)。",
    example: "插入 30、10、20，如何恢复平衡？",
    solution: [
      "30 左高 2，右高 0，BF 为 2。路径先左后右。",
      "先在 10 左旋，20 取代 10 成为 30 的左孩子。",
      "再在 30 右旋，20 成为根，左右孩子分别为 10 和 30。",
    ],
    trap: "LL 描述插入路径，修复用右旋。双旋先转孩子再转祖先。",
    focus: "每次旋转后用中序遍历检查是否遗失中间子树。",
    summary: "旋转保序，高度约束保证查找路径短。",
    related: [bst, "ds-tree"],
    quiz: [
      {
        id: avl + "-q",
        difficulty: 2,
        stem: "空 AVL 树依次插入 10、40、25。按标准插入调整，先做什么旋转？",
        options: ["在 10 右旋", "在 40 右旋", "在 10 左旋", "在 40 左旋"],
        answer: 1,
        analysis:
          "10 发生 RL 失衡。先将 25 右旋提到 40 上方，再在 10 左旋，以 25 为根。",
        reasons: [
          "10 没有左孩子。",
          "先把弯折路径拉直。",
          "这是第二步。",
          "40 没有右孩子。",
        ],
      },
    ],
  },
  {
    id: hash,
    title: "散列函数",
    chapter: 7,
    goal: "用除留余数法计算初始地址，识别同义词。",
    before: "会做带余数的除法。",
    intro:
      "若要从几万个学号里找一个，每次从头比较代价很高。把学号换算成一个较小的地址，可以从那里直接找起。",
    analogy: "把包裹按取件码末位分进十个筐。同筐的包裹仍要核对完整号码。",
    definition:
      "散列函数把关键字映射到合法地址。不同关键字映射到同一地址时发生冲突，这些关键字称为同义词。",
    steps: [
      "确认地址范围为 0 到 m−1。",
      "选定题目给出的除数 p，满足 1≤p≤m。",
      "用非负键除以 p，余数就是初始地址。",
    ],
    formula: "k=qp+r,\\quad 0\\le r<p,\\quad H(k)=r",
    derive:
      "商 q 表示完整的 p 个一组，剩余 r 落在 0 到 p−1 内。两个键相差 p 的整数倍时余数相等。",
    example: "表长 10，H(k)=k mod 7，15、22、18 分别落入哪里？",
    solution: [
      "15=2×7+1，22=3×7+1，两者都映射到 1。",
      "18=2×7+4，映射到 4。",
      "7、8、9 不会成为初址，但线性探测仍可能到达。",
    ],
    trap: "题设除数未必等于表长。",
    focus: "区分初始地址和解决冲突后的实际地址。",
    summary: "映射缩短查找路径，但有限地址可能容纳多个候选。",
    related: [probe, cost],
    quiz: [
      {
        id: hash + "-q",
        difficulty: 1,
        stem: "H(k)=k mod 11，哪一个键和 35 互为同义词？",
        options: ["36", "13", "11", "25"],
        answer: 1,
        analysis: "35=3×11+2，13=11+2，两者相差两个 11。",
        reasons: ["余数为 3。", "余数同为 2。", "余数为 0。", "余数为 3。"],
      },
    ],
  },
  {
    id: probe,
    title: "冲突处理",
    chapter: 7,
    goal: "独立画出线性探测表与拉链表。",
    before: "会求关键字的散列地址。",
    intro:
      "两个键被分到同一地址时，既可以沿表继续找空位，也可以在原位置挂一条链。查找必须能追踪插入时走过的路径。",
    analogy:
      "停车场的指定车位被占，可以顺着编号找下一个空位。寄存柜则可以把同组物品串在同一挂钩上。",
    definition:
      "开放定址法按约定探测序列寻找表内位置。拉链法用同一桶的链表容纳同义词。",
    steps: [
      "线性探测从初址开始，冲突时加一，越过末尾回到 0。",
      "至多探测一整圈。遇相同键停止，遇从未用过的槽可插入。",
      "拉链法仅在对应桶内比较，按约定头插或尾插。",
    ],
    formula: "H_i(k)=(H(k)+i)\\bmod m,\\quad i=0,1,\\ldots,m-1",
    derive:
      "第 i 次偏移相当于多走 i 格。取模让 m 回到 0，连续 m 个偏移刚好覆盖全表。",
    example: "表长 7，按模 7 依次插入 6、13、20。",
    solution: [
      "三个初址均为 6。",
      "线性探测依次放到 6、0、1。",
      "若改用拉链法尾插，6 号桶顺序为 6、13、20。",
    ],
    trap: "开放定址中，直接把删除位置改为从未使用会截断后续查找。可用删除标记让查找继续。",
    focus: "探测按表长回绕，链内顺序由插入规则决定。",
    summary: "冲突处理方法同时决定了存放位置和查找路径。",
    related: [hash, cost, "ds-list"],
    quiz: [
      {
        id: probe + "-q",
        difficulty: 2,
        stem: "长度 5 的空表用模 5 散列和线性探测，依次插入 4、9、5。键 5 最终位于哪个下标？",
        options: ["0", "4", "2", "1"],
        answer: 3,
        analysis:
          "4 落在 4，9 从 4 回绕到 0。5 的初始地址 0 被占，下一格 1 为空。",
        reasons: [
          "0 被 9 占据。",
          "4 被 4 占据。",
          "下标 1 已可插入。",
          "首次空位是 1。",
        ],
      },
    ],
  },
  {
    id: cost,
    title: "散列表查找效率",
    chapter: 7,
    goal: "分别枚举成功与失败路径，求平均探测次数。",
    before: "了解线性探测与加权平均。",
    intro:
      "表中即使剩很多空位，若已占的槽挤在一起，从这一段开头开始找仍会很慢。",
    analogy:
      "找人时，找到本人即可停。要确认他不在这排连续坐满的座位中，还得看到第一个空座。",
    definition:
      "装填因子 α 为已有键数 n 与表长 m 的比。这里讨论无删除标记且至少有一空槽的线性探测表，按访问槽次数计费。",
    steps: [
      "成功时从每个已有键的初址开始，数到该键所在位置。",
      "失败时从每个可能的初址开始，数到第一个空位，计入空位。",
      "按各自概率加权；等概率时分别除以已有键数和初址数。",
    ],
    formula:
      "\\alpha=n/m,\\quad A_s=\\frac{\\sum_k C_k}{n},\\quad A_f=\\frac{\\sum_{i=0}^{m-1}F_i}{m}",
    derive:
      "若所有已有键等可能，每个目标概率为 1/n。若初址覆盖全表且等可能，每个初址概率为 1/m。把这两个概率分别代入期望式。",
    example:
      "表长 5，按模 5 线性探测依次插入 4、9。已有键等可能，各初址等可能。",
    solution: [
      "4 在下标 4，9 在下标 0，成功平均为 (1+2)/2。",
      "从 0、1、2、3、4 开始失败探测，次数分别是 2、1、1、1、3。",
      "失败平均为 8/5，装填因子为 2/5。",
    ],
    trap: "若题目只计关键字比较，最后一个空槽没有关键字，不能照搬含空槽的探测次数。",
    focus: "确认题目分母，除数小于表长时部分槽无法作为初始地址。",
    summary: "成功看实际键，失败看可能初址。",
    related: [asl, probe],
    quiz: [
      {
        id: cost + "-q",
        difficulty: 3,
        stem: "线性探测表长 4，初址 0～3 等可能，只有下标 1 和 2 被占，无删除标记。失败查找计入空槽，平均访问多少槽？",
        options: ["7/4", "5/4", "3/2", "3/4"],
        answer: 0,
        analysis:
          "依次从 0、1、2、3 出发，访问 1、3、2、1 个槽，故平均为 7/4。",
        reasons: [
          "包含终止的空槽。",
          "从 1 出发还要经过 2 和 3。",
          "只按两个键的成功路径平均不适用。",
          "漏计每次失败的终止空槽。",
        ],
      },
    ],
  },
];
