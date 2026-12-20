import type { Course } from "./model";
// An arrow means that reading the source first helps explain the target.
// Mere analogies are kept out of the prerequisite traversal.
export const dependencies: [string, string][] = [
  ["ds-stack", "ds-case-8"],
  ["ds-stack", "ds-case-9"],
  ["ds-kmp", "ds-case-17"],
  ["ds-tree", "ds-case-35"],
  ["ds-case-36", "ds-case-37"],
  ["ds-case-38", "ds-case-41"],
  ["ds-case-19", "ds-case-43"],
  ["ds-case-44", "ds-case-48"],
  ["ds-case-48", "ds-case-49"],
  ["co-base", "co-case-9"],
  ["co-cache", "co-case-18"],
  ["co-case-19", "os-case-16"],
  ["os-pv", "os-case-13"],
  ["os-page", "os-case-18"],
  ["os-case-18", "os-case-20"],
  ["net-case-6", "net-case-7"],
  ["net-ip", "net-case-26"],
  ["net-case-29", "net-case-31"],
  ["net-case-41", "net-case-42"],
  ["net-case-45", "net-case-46"],
  ["net-http", "net-case-48"],
  ["ds-basic-model", "ds-basic-linear"],
  ["ds-basic-model", "ds-basic-alg"],
  ["ds-basic-alg", "ds-time"],
  ["ds-basic-linear", "ds-array"],
  ["ds-list", "ds-basic-double"],
  ["ds-basic-linear", "ds-basic-queue"],
  ["ds-basic-queue", "ds-basic-ring"],
  ["ds-basic-queue", "ds-bfs"],
  ["ds-tree", "ds-huffman"],
  ["ds-tree", "ds-search-bst"],
  ["ds-search-bst", "ds-search-avl"],
  ["ds-search-hash", "ds-search-probe"],
  ["ds-search-probe", "ds-search-cost"],
  ["ds-search-asl", "ds-search-cost"],
  ["ds-bfs", "ds-mg-topo"],
  ["ds-mg-topo", "ds-mg-critical"],
  ["ds-bfs", "ds-dijkstra"],
  ["ds-dijkstra", "ds-mg-floyd"],
  ["ds-bfs", "ds-mg-prim"],
  ["ds-bfs", "ds-mg-kruskal"],
  ["co-addr", "co-plus-cycle"],
  ["co-plus-cycle", "co-plus-path"],
  ["co-pipe", "co-plus-hazard"],
  ["co-plus-irq", "co-plus-driven"],
  ["os-state", "os-plus-ipc"],
  ["os-pv", "os-plus-buffer"],
  ["os-pv", "os-plus-rw"],
  ["os-pv", "os-plus-table"],
  ["os-plus-table", "os-plus-prevent"],
  ["os-plus-table", "os-plus-detect"],
  ["net-ip", "net-aggregate"],
  ["net-ip", "net-plus-arp"],
  ["net-ip", "net-plus-nat"],
  ["net-ip", "net-plus-frag"],
  ["net-flow", "net-plus-reno"],
  ["net-delay", "net-plus-cd"],
  ["ds-array", "ds-list"],
  ["ds-array", "ds-stack"],
  ["ds-array", "ds-binary"],
  ["ds-array", "ds-insertion"],
  ["ds-array", "ds-bubble"],
  ["ds-array", "ds-kmp"],
  ["ds-list", "ds-tree"],
  ["ds-tree", "ds-bfs"],
  ["os-state", "os-cpu"],
  ["os-state", "os-bank"],
  ["os-state", "os-pv"],
  ["os-page", "os-replace"],
  ["ds-tree", "os-dir"],
  ["ds-time", "ds-binary"],
  ["ds-time", "ds-insertion"],
  ["ds-time", "ds-bubble"],
  ["co-base", "co-code"],
  ["co-code", "co-add"],
  ["co-base", "co-float"],
  ["co-base", "co-cache"],
  ["co-base", "co-chip"],
  ["co-base", "co-addr"],
  ["co-time", "co-pipe"],
  ["co-bus", "co-dma"],
  ["co-base", "os-page"],
  ["co-base", "net-ip"],
  ["co-base", "net-crc"],
  ["net-ip", "net-route"],
  ["net-layers", "net-tcp"],
  ["net-tcp", "net-flow"],
  ["net-layers", "net-dns"],
  ["net-dns", "net-http"],
  ["net-delay", "net-arq"],
  ["net-arq", "net-flow"],
];
export const bridges: [string, string, string][] = [
  [
    "os-plus-ipc",
    "net-tcp",
    "管道与 TCP 都可以呈现字节流。应用要自己划分消息边界，TCP 还需处理网络丢失与乱序。",
  ],
  [
    "ds-basic-ring",
    "os-plus-buffer",
    "循环队列保存缓冲内容，信号量约束何时能放入或取走。",
  ],
  [
    "co-cache",
    "os-replace",
    "缓存行替换与页面置换都要决定有限空间中淘汰谁。前者以块为单位，后者以页为单位。",
  ],
  [
    "co-cache",
    "os-page",
    "块内偏移和页内偏移都保留地址低位，分别定位块内与页内的字节。",
  ],
  [
    "co-addr",
    "os-page",
    "寻址先确定操作数的有效地址。启用分页后，还要将虚拟地址转换成物理地址。",
  ],
  [
    "co-dma",
    "os-call",
    "进程通过系统调用请求读写，内核可安排 DMA 在设备与内存间搬运数据。",
  ],
  [
    "co-dma",
    "os-disk",
    "磁盘调度决定请求服务顺序，DMA 可承担选中请求的数据搬运。",
  ],
  [
    "co-bus",
    "net-delay",
    "传完一批数据的理想时间都能由数据量除以速率求出。网络还要单独计入传播时延。",
  ],
  [
    "os-call",
    "net-tcp",
    "应用可通过套接字系统调用请求内核建立 TCP 连接，让不同主机的进程交换数据。",
  ],
  [
    "os-state",
    "net-http",
    "阻塞式读取响应时，进程可能因等待数据进入阻塞态。数据到达后，它先恢复就绪。",
  ],
  [
    "os-index",
    "os-dir",
    "目录负责按文件名寻找文件，索引分配负责按逻辑块号找到相应的数据块。",
  ],
  [
    "net-channel",
    "net-delay",
    "信道容量限制传输速率，影响发送时延。传播时延还要看介质中的传播速度和距离。",
  ],
  [
    "net-arq",
    "net-crc",
    "校验负责发现可能的差错，重传协议负责恢复丢失或出错的数据。",
  ],
  [
    "co-pipe",
    "net-arq",
    "流水线与连续发送都允许多个任务同时在途，提高吞吐量未必能降低单个任务的时延。",
  ],
  [
    "ds-tree",
    "os-dir",
    "目录层次可以用树表示。从根走到文件的路径就对应一串目录名。",
  ],
  ["ds-array", "os-page", "把单级页表看成数组，虚页号就相当于下标。"],
  [
    "ds-list",
    "os-fit",
    "空闲分区可以用链表串联，首次适应沿链依次寻找足够大的分区。",
  ],
  [
    "ds-bfs",
    "os-cpu",
    "广度优先搜索的待访问队列与先来先服务的就绪队列都按先入先出取元素。",
  ],
  [
    "ds-array",
    "os-index",
    "将数组的按下标访问与索引分配对照，理解为何磁盘块不连续也能按逻辑块号定位。",
  ],
  [
    "os-pv",
    "os-bank",
    "信号量能限制并发访问，但多个资源的申请顺序仍可能造成死锁。银行家算法在批准申请前检查安全性。",
  ],
];

export function buildNetwork(courses: Course[]) {
  const nodes = courses.flatMap((c) =>
    c.lessons.map((l) => ({ ...l, subject: c.id })),
  );
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = dependencies.filter(([a, b]) => byId.has(a) && byId.has(b));
  const toNodes = (ids: string[]) =>
    Array.from(new Set(ids)).flatMap((id) => {
      const n = byId.get(id);
      return n ? [n] : [];
    });
  const parents = (id: string) =>
    toNodes(edges.filter(([, b]) => b === id).map(([a]) => a));
  const children = (id: string) =>
    toNodes(edges.filter(([a]) => a === id).map(([, b]) => b));
  function path(id: string) {
    const seen = new Set<string>(),
      order: string[] = [];
    function visit(k: string) {
      if (seen.has(k)) return;
      seen.add(k);
      parents(k).forEach((n) => visit(n.id));
      order.push(k);
    }
    visit(id);
    return toNodes(order);
  }
  function nearby(id: string) {
    const notes = new Map<string, string>();
    for (const [a, b, why] of bridges) {
      if (a === id && byId.has(b)) notes.set(b, why);
      if (b === id && byId.has(a)) notes.set(a, why);
    }
    const before = parents(id),
      after = children(id);
    const direct = new Set([
      id,
      ...before.map((n) => n.id),
      ...after.map((n) => n.id),
    ]);
    const other = toNodes([
      ...notes.keys(),
      ...(byId.get(id)?.related ?? []),
      ...nodes.filter((n) => n.related.includes(id)).map((n) => n.id),
    ]).filter((n) => !direct.has(n.id));
    return { before, after, other, notes };
  }
  return { nodes, path, nearby };
}
