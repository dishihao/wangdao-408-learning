import type { Frame, Lab, Lesson, Quiz } from "./model";
const id = (key: string) => "ds-mg-" + key;
function quiz(
  key: string,
  stem: string,
  options: string[],
  answer: number,
  analysis: string,
  reasons: string[],
  difficulty: 1 | 2 | 3 = 2,
): Quiz[] {
  return [
    {
      id: id(key) + "-q1",
      stem,
      options,
      answer,
      analysis,
      reasons,
      difficulty,
    },
  ];
}
export const lessons: Lesson[] = [
  {
    id: id("prim"),
    chapter: 6,
    title: "Prim最小生成树",
    goal: "从指定起点手推选边过程，解释为什么不会形成环。",
    before:
      "无向图的边没有方向。边权是连接成本，连通表示任意两点之间都有路径。",
    intro:
      "把所有地点连起来，总造价要小。只要还能删掉一条边而不影响连通，它就不是一棵树。我们要求的是所有覆盖全部顶点的树里，总权值最小的一棵。",
    analogy: "从已有电网出发，每次找最便宜的一段线，把一个新村庄接进来。",
    definition:
      "在连通无向带权图上，从单个顶点组成的集合 S 出发，反复选择一端在 S 内、另一端在 S 外的最轻边，加入它和新顶点。",
    steps: [
      "令 S 仅含起点。",
      "对每个圈外顶点，记录它直接接入圈内的最低代价和对应边。没有直连边记为无穷。",
      "挑出记录中最小的一条。新顶点之前不在树里，给它接一条边不会成环。",
      "加入新点后比较它提供的新接法，直到所有点都进圈。若再无跨界边且仍有圈外点，原图不连通。",
    ],
    formula: String.raw`\mathrm{low}'[v]=\min\{\mathrm{low}[v],w(u,v)\}`,
    derive:
      "圈内新增加的只有 u，所以圈外点 v 只多出一种接法。为什么敢选最轻边？若一棵包含已选边的最优树没用它，加上它会产生一个环。环必有另一条跨界边，换掉那条边仍连通且总价不会变大。",
    example: "无向边 AB=4、AC=3、BC=1、BD=2、CD=6。从 A 出发怎样连？",
    solution: [
      "起点只能用 AB 或 AC，先选 AC=3。",
      "圈内 A、C。去 B 的两种代价是 4 和 1，去 D 是 6。选 CB=1。",
      "B 入圈后，D 的代价从 6 降到 2。选 BD，合计 3+1+2=6。",
    ],
    trap: "Dijkstra 比较从起点累计的路长，Prim 比较新接一条边的成本。",
    focus: "逐轮写下集合和候选边。并列最小可以任选，总权值一致，边集可能不同。",
    summary: "从一个点长成一棵树。每一步都跨界，并且只接入一个新点。",
    related: [id("kruskal"), "ds-dijkstra"],
    quiz: quiz(
      "prim",
      "无向图 AB=5、AC=2、BC=4、BD=1、CD=7。Prim 从 A 出发，第 2 条边是哪条？",
      ["BD", "AB", "BC", "CD"],
      2,
      "先取 AC。此时跨界的边是 AB、BC、CD，最轻为 BC。",
      [
        "两端都还在圈外。",
        "比 BC 贵 1。",
        "跨界且代价 4 最小。",
        "是候选边但代价最大。",
      ],
    ),
  },
  {
    id: id("kruskal"),
    chapter: 6,
    title: "Kruskal最小生成树",
    goal: "按边权排序选边，用连通分量判断能否接纳一条边。",
    before: "树是连通无环的无向图。一个连通分量是一组彼此能沿已有边到达的点。",
    intro:
      "先把每个顶点看成单独的小岛。连接不同岛群能减少孤立的部分，同一岛群内部再连接就会绕出环。",
    analogy:
      "道路公司把所有施工报价从低到高排队。只批准能打通两个尚不相通地区的项目。",
    definition:
      "对无向带权图依边权非降序扫描。仅当两端属于当前森林的不同连通分量时，才接受这条边并合并分量。",
    steps: [
      "给每个点独立的集合编号，按权从小到大排边。",
      "查两端所在集合。相同说明已有一条通路，跳过这条边。",
      "不同就连接并合并集合。合并前这条边是跨出该分量的最轻边之一，可以安全选择。",
      "只剩一个集合时停止。扫描完仍有多个集合则只能得到最小生成森林。",
    ],
    formula: String.raw`c=n-k\quad\Longrightarrow\quad k=n-1\ (c=1)`,
    derive:
      "起始有 n 个分量。每条被接受的边合并两个分量，使数量恰好减少 1。接纳 k 条后剩 n−k 个，所以连通时恰有 n−1 条。实际可用并查集的查找与合并操作管理分量。",
    example: "AB=1、BC=2、AC=3、CD=6、BD=8，求最小生成树。",
    solution: [
      "接受 AB 和 BC，此时 A、B、C 已连通。",
      "AC 虽然比 CD 便宜，两端却已在同一分量，跳过。",
      "选 CD 接入 D。已选 3 条，总权值为 9。",
    ],
    trap: "不能直接拿最便宜的 n−1 条边，可能在局部围成环。",
    focus: "画出每次合并后的分量。森林中可以同时有多棵非平凡的树。",
    summary: "全局从轻到重找边，不成环才收下。",
    related: [id("prim"), "ds-bfs"],
    quiz: quiz(
      "kruskal",
      "6 个顶点的无向图，Kruskal 已考察 5 条边，其中 2 条因成环被跳过。此时森林有几个分量？",
      ["1", "2", "3", "4"],
      2,
      "已选 5−2=3 条。每次合并减少一个分量，现有 6−3=3 个。",
      [
        "把考察过的边全部当成已选。",
        "误把跳过的边数当成分量数。",
        "三个成功合并从六个分量中消去三个。",
        "误把两次跳过当成成功合并。",
      ],
    ),
  },
  {
    id: id("floyd"),
    chapter: 6,
    title: "Floyd多源最短路",
    goal: "给出一轮距离矩阵的变化，说明为何中转点要放在最外层。",
    before:
      "有向边 AB 表示 A 能直接到 B，反向未必成立。矩阵第 i 行第 j 列记 i 到 j 的距离。",
    intro:
      "想同时知道每对城市之间的最低费用，可以逐个开放中转站。先只准直达，随后允许在 A 换乘，再允许 A、B 都能换乘。",
    analogy:
      "每新增一个可换乘站，检查“到该站的最优路线＋从该站离开的最优路线”能否打破原纪录。",
    definition:
      "Floyd 用动态规划计算各点对的最短距离，适用于不存在负权环的图。实验限非负权。",
    steps: [
      "对角线置 0，直连处填边权，不可直达处先填 ∞。",
      "固定一个新中转点 k，枚举所有出发点 i 与目的点 j。",
      "若 i 能到 k 且 k 能到 j，就比较经 k 的距离和旧距离，取小者。",
      "本轮所有点对处理完，再开放下一个中转点。",
    ],
    formula: String.raw`D_{ij}^{(k)}=\min\big(D_{ij}^{(k-1)},D_{ik}^{(k-1)}+D_{kj}^{(k-1)}\big)`,
    derive:
      "前 k 个顶点可以中转时，最优简单路径要么没用第 k 个点，要么在该点分为两段。两段内部都只用前 k−1 个中转点，分别取最短即可。若不固定最外层 k，所需的上一阶段结果可能还没算好。",
    example:
      "有向边 AB=2、BC=3、AC=9、CD=1。依次开放 A、B、C、D 后，A 到 D 最短距离是多少？",
    solution: [
      "初始 A 到 D 不可直达，记 ∞。",
      "开放 B 时，A 到 C 经 B 缩短到 2+3=5。",
      "开放 C 后，A 到 D 更新为 5+1=6。开放 D 不再改善。",
    ],
    trap: "∞ 表示不可达。用有限大整数实现时先检查可达性再加，避免溢出。",
    focus: "记清横行是起点，纵列是终点。n 个中转点每次检查 n² 对，时间 O(n³)。",
    summary: "限制中转点集合，逐轮放宽限制，最终得到所有点对的最短距离。",
    related: ["ds-dijkstra", "ds-bfs"],
    quiz: quiz(
      "floyd",
      "当前 A 到 C 为 8，A 到 B 为 3，B 到 C 为 6。本轮只新增 B 为中转点，更新后 A 到 C 为多少？",
      ["3", "6", "8", "9"],
      2,
      "经 B 的路径代价为 3+6=9，原路径 8 更短。",
      [
        "仅算前半段。",
        "仅算后半段。",
        "保留原有较短路线。",
        "没有与原距离取最小值。",
      ],
      1,
    ),
  },
  {
    id: id("topo"),
    chapter: 6,
    title: "拓扑排序",
    goal: "根据入度输出合法先后次序，并判断图是否有环。",
    before: "有向边 u→v 表示 u 必须先于 v。入度是指向当前顶点的边数。",
    intro:
      "只知道哪些任务依赖哪些任务，也能排出一张执行清单。没有前置任务的项目可以先做。",
    analogy:
      "选课时，先完成不需要先修课的课程。每学完一门，便可划去其他课表里对它的要求。",
    definition:
      "把有向图的全部顶点排成线性序列，使每条边的起点都在终点前。存在这种序列当且仅当图无有向环。",
    steps: [
      "统计每个点的入度，所有入度为零的点都可选。",
      "任选一个可选点输出，并移走它的全部出边。",
      "每移走一条边，终点入度减 1。新出现的零入度点也成为候选。",
      "无候选时，若仍有顶点未输出，剩余子图含有向环。",
    ],
    formula: String.raw`d'(v)=d(v)-1\quad ((u,v)\text{ removed})`,
    derive:
      "一条出边被删，只消去终点的一项前置要求。若剩余每个点都有前驱，反向不断追溯，在有限点集中必会重复，说明存在环。",
    example: "A→C、B→C、C→D，列出所有拓扑序列。",
    solution: [
      "初始入度 A=0、B=0、C=2、D=1。",
      "先处理 A 或 B 都可，处理掉两者后 C 才变成 0。",
      "最后只能先 C 后 D，所以只有 ABCD、BACD。",
    ],
    trap: "某点不在环上也可能因依赖该环而不能输出。",
    focus: "对无环图，若任一步同时有两个候选，则排序不唯一。",
    summary: "每次取零入度点，删除其出边。能输出全部顶点就找到了合法次序。",
    related: ["ds-bfs", id("critical")],
    quiz: quiz(
      "topo",
      "有向图 A→B、B→C、C→B、C→D。不断删除零入度点，最多能输出几个点？",
      ["0", "1", "2", "4"],
      1,
      "只有 A 无前驱。删除 A 后，B 和 C 互相依赖，D 又依赖 C。",
      [
        "A 可以先输出。",
        "只有 A 可输出。",
        "D 虽不在环中，却也无法输出。",
        "图有环，不可能输出全部。",
      ],
    ),
  },
  {
    id: id("critical"),
    chapter: 6,
    title: "关键路径",
    goal: "从事件时刻求活动余量，找出决定总工期的活动。",
    before: "先掌握拓扑排序。这里顶点表示事件，带权有向边表示有时长的活动。",
    intro:
      "工序并行时，完成时间由最慢的依赖链决定。哪怕一条支线早早完成，汇合处也要等齐所有前驱。",
    analogy:
      "烤面包和煮咖啡同时开始，两样齐了才上桌。慢的一项推迟会拖累整份早餐。",
    definition:
      "在单源单汇的无环活动网络中，关键路径是从源点到汇点的最长路径。假设资源充足且只受依赖约束，其长度等于最短总工期。",
    steps: [
      "源点最早时间置 0，按拓扑序向前。每个事件从所有前驱完成时间中取最大值。",
      "汇点最迟时间等于它的最早时间。按逆拓扑序向后，从后继最迟时间减活动时长的各值中取最小。",
      "活动最早开始为起点最早时间，最迟开始为终点最迟时间减去时长。两者相等的活动是关键活动。",
    ],
    formula: String.raw`e_{uv}=ve_u,\quad l_{uv}=vl_v-w_{uv},\quad s_{uv}=l_{uv}-e_{uv}`,
    derive:
      "若活动在 t 开始，必须满足 t ≥ ve[u] 且 t+w ≤ vl[v]。把这两个边界相减得到可推迟的时间 s。",
    example:
      "AB=3、AC=2、BD=4、CD=3，均按从左到右的有向边理解。求工期与 AC 余量。",
    solution: [
      "B、C 最早时刻为 3、2。D 取 max(3+4,2+3)=7。",
      "反推 B、C 最迟时刻为 7−4=3、7−3=4。",
      "AC 最迟开始为 4−2=2，最早为 0，余量 2。关键路径 A→B→D。",
    ],
    trap: "两个端点都是关键事件，连接它们的边仍可能有余量。必须计算活动的最早、最迟开始。",
    focus:
      "存在多条关键路径时，只缩短其中一条独有的活动，其他关键路径仍限制工期。",
    summary: "正推取最大、逆推取最小，余量为零的活动决定工期。",
    related: [id("topo")],
    quiz: quiz(
      "critical",
      "活动 X→Y 用时 4，事件 X 最早在 3 时发生，Y 最迟在 9 时发生。此活动可推迟多久而不延误工期？",
      ["2", "4", "5", "6"],
      0,
      "最迟开始时刻 9−4=5，最早开始为 3，余量是 5−3=2。",
      [
        "正确扣除了活动自身时长。",
        "这是工序耗时。",
        "这是最迟开始时刻。",
        "尚未减去活动时长。",
      ],
    ),
  },
];
type Edge = { u: number; v: number; w: number };
const name = (i: number) => "ABCDEFGH"[i];
const label = (e: Edge) => name(e.u) + name(e.v) + "(" + e.w + ")";
function parse(raw: string, undirected: boolean) {
  const parts = raw
    .trim()
    .toUpperCase()
    .split(/[\s,，;；]+/);
  const n = Number(parts.shift());
  if (!Number.isInteger(n) || n < 2 || n > 8 || parts.length > 56)
    throw Error("先填顶点数 2～8，最多输入 56 条边。");
  const keys = new Set<string>();
  const edges = parts.map((p) => {
    if (!/^[A-H][A-H]\d{1,2}$/.test(p))
      throw Error("格式示例 AB3，权值 0～99。");
    const u = p.charCodeAt(0) - 65,
      v = p.charCodeAt(1) - 65,
      w = +p.slice(2);
    const key = undirected ? [u, v].sort().join() : p.slice(0, 2);
    if (u === v || u >= n || v >= n || keys.has(key))
      throw Error("顶点应在范围内，不能有自环或重复边。");
    keys.add(key);
    return { u, v, w };
  });
  return { nodes: Array.from({ length: n }, (_, i) => i), edges };
}
function mst(prim: boolean, raw: string) {
  const { nodes, edges } = parse(raw, true),
    frames: Frame[] = [];
  const comp = nodes.slice(),
    selected: string[] = [];
  let total = 0;
  const snap = (line: number, text: string, e?: Edge) =>
    frames.push({
      line,
      text,
      cells: nodes.map(
        (i) =>
          name(i) +
          (prim
            ? comp[i] === 0
              ? " 已入树"
              : " 圈外"
            : " 组" + name(comp[i])),
      ),
      active: e ? [e.u, e.v] : [],
      vars: { 总权值: total, 已选: selected.join("、") || "无" },
    });
  const sorted = prim ? edges : edges.sort((a, b) => a.w - b.w);
  snap(
    0,
    prim
      ? "从 A 开始，按输入顺序打破平局。"
      : "扫描顺序：" + sorted.map(label).join("、"),
  );
  for (
    let i = 0;
    i < sorted.length && selected.length < nodes.length - 1;
    i++
  ) {
    let e: Edge | undefined;
    if (prim) {
      for (const x of edges)
        if ((comp[x.u] === 0) !== (comp[x.v] === 0) && (!e || x.w < e.w)) e = x;
    } else e = sorted[i];
    if (!e) break;
    const a = comp[e.u],
      b = comp[e.v];
    if (a === b) {
      snap(1, label(e) + " 两端同组，舍弃以免成环。", e);
      continue;
    }
    snap(
      1,
      label(e) +
        (prim ? " 是最便宜的跨界边之一。" : " 连接两个分量，可以选用。"),
      e,
    );
    for (const j of nodes)
      if (comp[j] === Math.max(a, b)) comp[j] = Math.min(a, b);
    selected.push(label(e));
    total += e.w;
    snap(2, "选入 " + label(e) + "，总权值增加 " + e.w + "。", e);
  }
  snap(
    3,
    selected.length === nodes.length - 1
      ? "已连接全部顶点，得到最小生成树。"
      : "图不连通，不存在生成树。",
  );
  return frames;
}
function floyd(raw: string) {
  const { nodes, edges } = parse(raw, false),
    frames: Frame[] = [];
  const d: number[][] = nodes.map((i) =>
    nodes.map((j) => (i === j ? 0 : Infinity)),
  );
  edges.forEach(({ u, v, w }) => (d[u][v] = w));
  const snap = (line: number, text: string, i?: number) =>
    frames.push({
      line,
      text,
      cells: d.map(
        (r, j) =>
          name(j) + " → " + r.map((t) => (isFinite(t) ? t : "∞")).join(" / "),
      ),
      active: i === undefined ? [] : [i],
    });
  snap(
    0,
    "每行按 " + nodes.map(name).join("、") + " 排列目的地。∞ 表示还不可达。",
  );
  for (const k of nodes) {
    snap(1, "新增中转站 " + name(k) + "，只展示改善距离的步骤。");
    for (const i of nodes)
      for (const j of nodes) {
        const v = d[i][k] + d[k][j];
        if (v < d[i][j]) {
          const old = d[i][j];
          d[i][j] = v;
          snap(
            2,
            name(i) +
              "→" +
              name(j) +
              " 经 " +
              name(k) +
              " 缩短为 " +
              d[i][k] +
              " + " +
              d[k][j] +
              " = " +
              v +
              "，原为 " +
              (isFinite(old) ? old : "∞") +
              "。",
            i,
          );
        }
      }
  }
  snap(3, "全部顶点均可中转。");
  return frames;
}
function dag(critical: boolean, raw: string) {
  const { nodes, edges } = parse(raw, false),
    frames: Frame[] = [];
  const adj = nodes.map(() => [] as Edge[]),
    ind = nodes.map(() => 0),
    ve = nodes.map(() => 0),
    vl = nodes.map(() => Infinity);
  for (const e of edges) {
    adj[e.u].push(e);
    ind[e.v]++;
  }
  const ready = nodes.filter((i) => !ind[i]),
    order: number[] = [];
  if (
    critical &&
    (ready.length !== 1 || adj.filter((x) => !x.length).length !== 1)
  )
    throw Error("关键路径实验要求唯一源点与汇点。");
  const snap = (line: number, text: string, active: number[] = []) =>
    frames.push({
      line,
      text,
      cells: nodes.map(
        (i) =>
          name(i) +
          (critical
            ? " 早" + ve[i] + " 晚" + (isFinite(vl[i]) ? vl[i] : "?")
            : order.includes(i)
              ? " 已出"
              : " 入度" + ind[i]),
      ),
      active,
      vars: {
        已输出: order.map(name).join("→") || "无",
        候选: ready.slice(order.length).map(name).join("、") || "无",
      },
    });
  snap(0, "统计入度，先收集所有零入度点。");
  for (let head = 0; head < ready.length; head++) {
    const u = ready[head];
    order.push(u);
    snap(1, "取出 " + name(u) + "，处理它的所有出边。", [u]);
    for (const { v, w } of adj[u]) {
      if (critical) ve[v] = Math.max(ve[v], ve[u] + w);
      if (--ind[v] === 0) ready.push(v);
      snap(
        2,
        name(v) +
          " 入度减到 " +
          ind[v] +
          (critical ? "，最早时刻更新为 " + ve[v] + "。" : "。"),
        [u, v],
      );
    }
  }
  if (order.length < nodes.length) {
    snap(3, "存在有向环，无法完成拓扑排序。");
    return frames;
  }
  snap(3, "全部顶点已输出。");
  if (critical) {
    const end = order[order.length - 1];
    vl[end] = ve[end];
    for (const u of order.slice().reverse()) {
      for (const { v, w } of adj[u]) vl[u] = Math.min(vl[u], vl[v] - w);
      snap(4, "反推 " + name(u) + " 的最迟时刻为 " + vl[u] + "。", [u]);
    }
    const key: string[] = [];
    for (const e of edges) {
      const slack = vl[e.v] - e.w - ve[e.u];
      if (slack === 0) key.push(label(e));
      snap(
        5,
        label(e) +
          " 的余量为 " +
          vl[e.v] +
          " − " +
          e.w +
          " − " +
          ve[e.u] +
          " = " +
          slack +
          "。",
        [e.u, e.v],
      );
    }
    snap(6, "总工期 " + ve[end] + "，关键活动：" + key.join("、"));
  }
  return frames;
}
export const labs: Lab[] = lessons.map((l) => {
  const k = l.id.slice(6),
    prim = k === "prim",
    tree = prim || k === "kruskal",
    all = k === "floyd",
    critical = k === "critical";
  return {
    id: l.id + "-lab",
    title: l.title,
    lesson: l.id,
    hint:
      "先填顶点数 2～8（从 A 起），再以空格分隔" +
      (tree ? "无向" : "有向") +
      "边。AB3 表示 A 到 B 权为 3，限 0～99。" +
      (k === "topo" ? "拓扑排序忽略权值。" : ""),
    initial: tree
      ? "4 AB4 AC3 BC1 BD2 CD6"
      : all
        ? "4 AB2 BC3 AC9 CD1"
        : "4 AB3 AC2 BD4 CD3",
    random: () =>
      "5 " +
      ["AB", "AC", "BD", "CD", "DE", "CE"]
        .map((x) => x + (1 + Math.floor(Math.random() * 9)))
        .join(" "),
    code: tree
      ? [
          prim ? "S = {A}" : "按权值升序排边，各点自成一组",
          prim ? "遍历所有边，选最轻跨界边" : "取下一条边，同组则跳过",
          "合并两组，累计成本",
          "检验是否已选 n−1 条边",
        ]
      : all
        ? [
            "初始化直达距离，D[i][i] = 0",
            "for k in V: for i in V: for j in V:",
            "  D[i][j] = min(D[i][j], D[i][k]+D[k][j])",
            "return D",
          ]
        : [
            "按入度初始化队列",
            "取队首 u，输出 u",
            "删除 u→v，入度清零则入队" +
              (critical ? "，更新 ve[v] = max(ve[v],ve[u]+w)" : ""),
            "检查是否全部输出",
            ...(critical
              ? [
                  "逆序求 vl[u] = min(vl[v]−w)",
                  "s = vl[v]−w−ve[u]",
                  "汇总余量为零的边",
                ]
              : []),
          ],
    complexity:
      (tree
        ? prim
          ? "本实验逐轮扫边，时间 O(VE+V²)，辅助空间 O(V)。"
          : "排序并用数组合并分量，时间 O(E log E + V²)，空间 O(V+E)。"
        : all
          ? "时间 O(V³)，空间 O(V²)。"
          : "邻接表核心计算的时间与空间均为 O(V+E)。") + "不计回放快照。",
    run: (raw) =>
      tree ? mst(prim, raw) : all ? floyd(raw) : dag(critical, raw),
  };
});
