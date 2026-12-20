import type { Lesson, Quiz, Lab, Frame } from "./model";
const id = (key: string) => "os-plus-" + key;
function quiz(
  k: string,
  stem: string,
  options: string[],
  answer: number,
  analysis: string,
  reasons: string[],
  difficulty: 1 | 2 | 3 = 2,
): Quiz[] {
  return [
    { id: id("q-" + k), stem, options, answer, analysis, reasons, difficulty },
  ];
}
export const lessons: Lesson[] = [
  {
    id: id("ipc"),
    chapter: 2,
    title: "进程通信",
    goal: "在共享内存、消息传递和管道之间选择，并判断读管道是否阻塞。",
    before: "知道进程拥有自己的地址空间，阻塞时不能使用处理机。",
    intro:
      "两个进程即使都定义了名叫 x 的变量，通常也看不到对方的修改。为了交接数据，需要约定一条双方都能访问的通道。",
    analogy:
      "共享内存像一起写白板，消息像寄一封封信，普通字节流管道像连着两间房的传送带。",
    definition:
      "进程间通信（IPC）用于进程间交换数据。共享内存映射同一片存储，消息传递通过发送和接收交接消息。此处普通管道按单向、有界、先进先出的字节流建模。",
    steps: [
      "建立管道，发送方保留写端，接收方保留读端，双方关闭不用的端口。",
      "读端有数据时先取走已有字节。一次写入的字节可能分多次读完。",
      "空管道仍有写端时，阻塞式读要等数据。所有写端均关闭且数据耗尽，正长度读才返回 0，表示文件结束。",
    ],
    formula: "B=B_0+W-R,\\quad 0\\le B\\le C",
    derive:
      "初始有 B₀ 个字节，每次实际写入 W 个增加库存，实际读出 R 个减少库存。容量 C 限制上界，未成功的访问不计数。",
    example:
      "父进程写入 abc 后关闭写端。子进程也关闭自己继承的写端，每次最多读 2 字节，按每次取足可用量计算。",
    solution: [
      "第一次取 ab，余 c。",
      "第二次取 c。写端虽已关闭，未读数据仍在。",
      "第三次管道为空且不存在写端，返回 0。",
    ],
    trap: "子进程若忘了关闭继承的写端，读空后可能一直等。共享内存提高数据共享效率，也需要同步访问。",
    focus: "分清消息边界、管道字节流、共享区的互斥要求。",
    summary: "判断管道读操作，先看库存，再看是否还有写端。",
    related: ["os-state", "os-pv"],
    quiz: quiz(
      "ipc",
      "阻塞式普通管道中还剩 1 字节，全部写端已关闭。读者连续两次各请求 1 字节，均无错误，返回值依次为？",
      ["0、0", "1、0", "1、阻塞", "阻塞、阻塞"],
      1,
      "先读出最后一个字节。第二次没有数据，也没有任何写端，得到文件结束。",
      [
        "关闭写端不会丢掉已写的数据。",
        "先排空，再返回 0。",
        "没有写端，无须等待。",
        "已有字节可读。",
      ],
      1,
    ),
  },
  {
    id: id("buffer"),
    chapter: 2,
    title: "生产者与消费者",
    goal: "写出容量有限的共享队列的 PV 顺序，解释锁放错位置的后果。",
    before: "P 申请一个许可，V 归还或交付一个许可。",
    intro:
      "生产者写入产品，消费者取走产品。两人要协调数量，也要避免同时修改队列。",
    analogy:
      "快递柜有空格才能存，有包裹才能取。操作控制面板时一次只能一人使用。",
    definition:
      "有界缓冲区用 empty 表示空位许可，用 full 表示产品许可，用 mutex 互斥地保护队列。空队列初值依次为 N、0、1。",
    steps: [
      "生产者执行 P(empty)，再 P(mutex)，入队后依次 V(mutex)、V(full)。",
      "消费者执行 P(full)，再 P(mutex)，出队后依次 V(mutex)、V(empty)。",
      "等待数量条件时不要占住对方完成操作所需的互斥锁。",
    ],
    formula: "E+F+I=N",
    derive:
      "按非负可用许可计数。取得一个数量许可后，该格进入在途状态 I，直到发出相反许可。无在途操作时，空位许可 E 与产品许可 F 之和等于 N。",
    example:
      "仅一个空格，队列初始为空。消费者先 P(mutex)，再 P(full)，生产者采用正常顺序。",
    solution: [
      "消费者持有锁，因没有产品而等待。",
      "生产者拿到空位许可，却拿不到锁。",
      "消费者等产品，生产者等锁，双方都无法继续。",
    ],
    trap: "不能把记录型信号量的负值直接解释为负件产品。实验使用非负许可和独立等待标记。",
    focus: "分别标出数量条件、临界区及每一个 V 对应唤醒的角色。",
    summary: "先等资源再进临界区，修改完成后通知另一方。",
    related: ["os-pv", id("prevent")],
    quiz: quiz(
      "buffer",
      "空队列容量 4。两名生产者各成功 P(empty) 一次，均未入队。此时可用 empty、full 和在途格数分别为？",
      ["4、0、0", "2、2、0", "2、0、2", "0、2、2"],
      2,
      "两个空位已被预约，但尚未发出产品许可。4−2=2 个可用空位，0 个可用产品，2 格在途。",
      [
        "遗漏已预约的格子。",
        "预约尚未产生产品。",
        "三项相加为 4 且符合事件顺序。",
        "另两个空位仍可申请。",
      ],
    ),
  },
  {
    id: id("rw"),
    chapter: 2,
    title: "读者与写者",
    goal: "理解首读者加锁、末读者释放的原因，辨别读者优先的风险。",
    before: "知道互斥锁和信号量的作用。",
    intro: "多个人可以同时查看不变的数据。一旦有人修改，其他人就得等他改完。",
    analogy: "一组同学同时读公告；换公告时需暂时挡住整个公告栏。",
    definition:
      "读者之间允许并发，写者与其他读者或写者互斥。读者优先策略允许新读者加入已有读群，即使已有写者等待。",
    steps: [
      "用互斥量保护读者计数。首位读者申请资源信号量，之后的读者加入读群。",
      "读者退出时在保护下递减计数，仅末位读者释放资源信号量。",
      "写者单独申请和释放资源信号量。若读群始终非空，写者可能饥饿。",
    ],
    formula: "R\\ge0,\\quad W\\in\\{0,1\\},\\quad RW=0",
    derive:
      "令 R、W 表示正在访问的读者和写者数。写者至多一个，且写入时 R 必须为 0，所以乘积恒为 0。",
    example: "读者甲进入后，写者乙申请，读者丙再申请。按读者优先处理。",
    solution: [
      "甲占用读群的资源许可，乙等待。",
      "丙可以与甲共同读。甲离开时读者数仍为 1。",
      "丙离开后，若无新读者，乙才可进入。",
    ],
    trap: "读者计数的互斥与数据本身的互斥是两件事。每位读者都独占数据会消除并发。",
    focus: "题目若改为写者优先，等待写者可能阻止新读者进入。",
    summary: "首读者代表整个群体申请，末读者代表群体归还。",
    related: ["os-pv", id("buffer")],
    quiz: quiz(
      "rw",
      "读者优先。甲乙正在读，写者排队。甲退出后丙申请读，乙尚未退出。下面哪项正确？",
      ["写者立刻进入", "丙可与乙并发读", "丙必须等所有写者", "写者与乙并发"],
      1,
      "甲退出时读群没有清空。读者优先允许丙加入，直到最后一名读者退出才允许写入。",
      ["乙仍在读。", "丙加入现有读群。", "这是另一种策略。", "读写必须互斥。"],
    ),
  },
  {
    id: id("table"),
    chapter: 2,
    title: "哲学家进餐",
    goal: "用资源等待环解释僵局，并设计破环方案。",
    before: "每个资源只有一个实例，拿不到就等待。",
    intro:
      "圆桌旁每人都要两支相邻的筷子才能吃饭。局部看来合理的拿取习惯，可能让所有人一起停住。",
    analogy: "每个装配工都拿到一件工具，却都在等邻座手里的另一件。",
    definition:
      "每位哲学家交替思考和进餐。筷子是互斥资源，必须同时拥有相邻两支才能进餐。",
    steps: [
      "将 n 支筷子编号为 0 到 n−1，第 i 人需要 i 和 (i+1) 对 n 取余。",
      "如果每人先拿 i，再等另一支，就可能形成完整等待环。",
      "改为总先拿小号再拿大号。沿等待链资源编号严格增加，无法回到起点。",
    ],
    formula: "c_1<c_2<\\cdots<c_k<c_1",
    derive:
      "若有环，持有 c₁ 的人等待更大的 c₂，以此类推，最后一人却必须等待比自己更小的 c₁，矛盾。",
    example: "4 人都已拿起自己的同号筷子。",
    solution: [
      "0 等 1，1 等 2，2 等 3，3 等 0。",
      "按升序方案，3 号应先拿 0，再拿 3，原来的持有格局不可能形成。",
    ],
    trap: "排除死锁并不保证调度公平。某人反复抢不到筷子仍可能饥饿。",
    focus: "说明究竟破坏了哪一个必要条件。",
    summary: "统一取资源的次序，就能消除循环等待。",
    related: [id("prevent"), "os-pv"],
    quiz: quiz(
      "table",
      "5 人，i 号需要 i 和 (i+1) mod 5 两支。采用小号优先，4 号的拿取顺序是？",
      ["4 再 0", "3 再 4", "0 再 4", "0 再 1"],
      2,
      "4 的下一支绕回 0，两支按编号升序排列为 0、4。",
      [
        "没有升序。",
        "这是 3 号的资源。",
        "正确处理环形边界。",
        "这是 0 号的资源。",
      ],
      1,
    ),
  },
  {
    id: id("prevent"),
    chapter: 2,
    title: "死锁条件与预防",
    goal: "识别形成死锁的四个必要条件，并能说明预防策略的代价。",
    before: "进程阻塞后要等待某个事件才有机会再次运行。",
    intro: "一组进程互相等对方先释放资源，谁也无法继续。",
    analogy:
      "两辆车分别占住窄道的一段，又都要求先进入对方所在的路段，且谁都不能倒退。",
    definition:
      "在经典可重用资源模型下，死锁要求互斥、请求并保持、不可剥夺和循环等待同时成立。预防通过设计资源规则破坏至少一个必要条件。",
    steps: [
      "检查资源是否可共享，能否被系统强制收回。",
      "检查进程等待新资源时，是否仍保留原资源。",
      "画等待关系，尝试统一资源次序或一次申请全部资源。",
    ],
    derive:
      "必要条件的含义是只要有一项不成立，该模型下死锁就不会发生。多实例时看到环还需检查其余实例是否有机会释放。",
    example: "甲需相机与打印机，乙也需两者，原先允许任意顺序。",
    solution: [
      "若各占一件再求另一件，就可能互等。",
      "规定都先申请相机，成功后再申请打印机。另一人等相机时不会持有打印机。",
      "若改为一次申请全部资源，可破坏请求并保持，但可能降低设备利用率。",
    ],
    trap: "预防在事先限制规则，避免则对具体请求检查是否安全。",
    focus: "区分饥饿、死锁与不安全状态。",
    summary: "先判断必要条件，再选择代价合适的破坏方式。",
    related: [id("table"), "os-bank", id("detect")],
    quiz: quiz(
      "prevent",
      "系统规定每个进程启动前原子申请全部所需资源，失败时不占用任何资源。这一规则直接破坏什么条件？",
      ["资源互斥", "请求并保持", "资源不可剥夺", "资源数量有限"],
      1,
      "等待资源时进程空手，得到资源后也不再请求其他资源。没有持有部分资源同时请求更多资源的阶段。",
      [
        "资源仍可互斥。",
        "等待与占有被分开。",
        "系统无须强行回收。",
        "没有增加资源数量。",
      ],
    ),
  },
  {
    id: id("detect"),
    chapter: 2,
    title: "死锁检测与解除",
    goal: "用当前请求矩阵化简资源分配图，找出未能释放资源的进程。",
    before: "向量比较要求每个分量分别满足。",
    intro:
      "检测时先问现在谁可以走完。每走完一个，其手中的资源就能让其他进程继续。",
    analogy: "先让缺的零件都凑得齐的工位完成任务，再把退回的工具分给其他工位。",
    definition:
      "对多实例可重用资源，Work 初始为当前可用量。未持有任何资源的进程不可能卡住别人，检测时先排除。假定满足当前请求后进程可完成。",
    steps: [
      "在持有资源且未消去的进程中，找 Requestᵢ ≤ Work 的进程。",
      "模拟其完成，把已持有量 Allocationᵢ 加回 Work。重新扫描。",
      "若无法推进，剩余持有资源的进程按此模型判为死锁。可选择终止部分进程或在支持回滚时剥夺资源，再重新检测。",
    ],
    formula: "Work'=Work-Request_i+(Allocation_i+Request_i)=Work+Allocation_i",
    derive: "新借出的资源随后原数归还，净增量只有原先占有的那部分。",
    example:
      "可用 (0,0)。甲持 (1,0) 求 (0,1)，乙持 (0,1) 求 (1,0)，丙持 (1,0) 求 (0,0)。",
    solution: [
      "先消去丙，Work 变为 (1,0)。",
      "乙可以完成，Work 变为 (1,1)。",
      "甲也能完成，最终 (2,1)。甲乙之间虽有环，却没有死锁。",
    ],
    trap: "检测用当前请求 Request。银行家算法用最大剩余需求 Need，不能混用。",
    focus: "同时比较各分量，记录每轮 Work。",
    summary: "消去能继续的持有者，借出的部分不能重复加回。",
    related: ["os-bank", id("prevent")],
    quiz: quiz(
      "detect",
      "当前可用 (1,2)。某进程已持 (2,1)，当前请求 (1,1)。模拟其完成后可用量为？",
      ["(2,2)", "(4,4)", "(1,2)", "(3,3)"],
      3,
      "分配后余 (0,1)，完成时返回 (3,2)，结果为 (3,3)。也可直接加回原占有量。",
      [
        "错误扣掉请求量。",
        "重复加了新借出的部分。",
        "遗漏原有资源释放。",
        "两类资源净增分别为 2 和 1。",
      ],
    ),
  },
];
function check(
  ok: unknown,
  msg = "请按示例填写，检查事件、数量和范围。",
): asserts ok {
  if (!ok) throw Error(msg);
}
function lab(
  k: string,
  title: string,
  hint: string,
  initial: string,
  other: string,
  code: string[],
  run: Lab["run"],
  complexity = "每个事件常数次状态更新，回放另存快照。",
): Lab {
  return {
    id: id("lab-" + k),
    lesson: id(k),
    title,
    hint,
    initial,
    random: () => (Math.random() < 0.5 ? initial : other),
    code,
    run,
    complexity,
  };
}
export const labs: Lab[] = [
  lab(
    "ipc",
    "管道读与文件结束",
    "小写字母写入单字节，? 读一个字节，! 关闭唯一写端。至多 32 个事件，容量 32。",
    "?ab!??",
    "abc??!?",
    ["读者等待写入", "写入或交给阻塞读者", "关闭写端", "取走首字节", "返回 0"],
    (input) => {
      check(/^[a-z?!]{1,32}$/.test(input));
      let open = true,
        waiting = false;
      const data: string[] = [],
        out: Frame[] = [];
      for (const c of input) {
        let text = "",
          line = 0;
        if (c === "?") {
          check(!waiting, "读者已在等数据，请先写入或关闭写端。");
          if (data.length) {
            text = "读到 " + data.shift();
            line = 3;
          } else if (open) {
            waiting = true;
            text = "管道空，读者阻塞";
          } else {
            line = 4;
            text = "文件结束，返回 0";
          }
        } else {
          check(open, "写端已关闭。");
          if (c === "!") {
            open = false;
            line = 2;
            text = waiting
              ? "关闭并唤醒读者，返回 0"
              : "关闭写端，保留未读字节";
          } else {
            line = 1;
            text = waiting ? "写入并被等待读者取走 " + c : "写入 " + c;
            if (!waiting) data.push(c);
          }
          waiting = false;
        }
        out.push({
          text,
          line,
          cells: data.length ? [...data] : ["空"],
          vars: { 写端: open ? "开" : "关", 读者: waiting ? "阻塞" : "可运行" },
        });
      }
      return out;
    },
  ),
  lab(
    "buffer",
    "缓冲区许可交接",
    "容量 1～9，空格后 P 生产、C 消费，最多 40 次。各一名角色，每次推进一个完整操作，条件不满足则挂起，条件恢复立即完成等待操作。",
    "2 PPPCCC",
    "1 CPPCCP",
    ["申请数量许可", "等待，未占互斥锁", "互斥操作队列并释放锁，发出相反许可"],
    (input) => {
      const m = /^([1-9])\s+([PC]{1,40})$/i.exec(input);
      check(m);
      const n = +m[1],
        data: number[] = [],
        out: Frame[] = [];
      let waiting = "",
        seq = 1;
      function act(who: string) {
        const p = who === "P",
          name = p ? "生产者" : "消费者";
        const snap = (line: number, text: string) =>
          out.push({
            line,
            text,
            cells: [...data, ...Array(n - data.length).fill("空")],
            vars: {
              empty: n - data.length,
              full: data.length,
              等待: waiting || "无",
            },
          });
        if (waiting === who) {
          snap(1, name + "已阻塞，不能再次申请");
          return;
        }
        if (p ? data.length === n : !data.length) {
          waiting = who;
          snap(1, name + "等待" + (p ? "空位" : "产品"));
          return;
        }
        if (p) data.push(seq++);
        else data.shift();
        snap(2, name + (p ? "入队，通知产品可用" : "取走队首，通知空位可用"));
        if (waiting) {
          const w = waiting;
          waiting = "";
          act(w);
        }
      }
      for (const c of m[2].toUpperCase()) act(c);
      return out;
    },
  ),
  lab(
    "rw",
    "读者优先准入",
    "R、W 表示到达，r、w 表示对应角色完成一次。读者可插队，同一时刻释放后优先放行所有等待读者。至多 40 步。",
    "RWRrrw",
    "WRWRwrrw",
    ["申请读写", "有人退出", "优先放行读群", "放行一名写者"],
    (input) => {
      check(/^[RWwr]{1,40}$/.test(input));
      let r = 0,
        w = 0,
        a = 0,
        b = 0;
      return [...input].map((c) => {
        if (c === "R") a++;
        if (c === "W") b++;
        if (c === "r") check(--r >= 0, "没有正在读的人。");
        if (c === "w") check(--w >= 0, "没有正在写的人。");
        let line = c === c.toLowerCase() ? 1 : 0;
        if (!w && a) {
          r += a;
          a = 0;
          line = 2;
        } else if (!w && !r && b) {
          w = 1;
          b--;
          line = 3;
        }
        return {
          line,
          text:
            { R: "读者到达", W: "写者到达", r: "读者离开", w: "写者离开" }[c] +
            "，" +
            (r ? "读群占用" : w ? "写者独占" : "空闲"),
          cells: ["读 " + r, "写 " + w, "等读 " + a, "等写 " + b],
          vars: { 读者: r, 写者: w },
        };
      });
    },
  ),
  ...["table", "prevent"].map((k, i) =>
    lab(
      k,
      i ? "统一资源顺序" : "圆桌等待环",
      "输入人数 3～9。按编号轮流尝试，每次拿一支，拿齐立即进餐并释放；每人只吃一次。" +
        (i ? "先拿小号。" : "先拿同号。"),
      "5",
      String(3 + Math.floor(Math.random() * 7)),
      ["取第一支", "已被占用，等待", "拿齐后进餐并释放", "本轮无人推进，死锁"],
      (input) => {
        check(/^[3-9]$/.test(input));
        const n = +input,
          state = Array(n).fill(0),
          held: number[] = Array(n).fill(-1),
          out: Frame[] = [];
        function snap(line: number, text: string) {
          out.push({
            line,
            text,
            cells: held.map(
              (p, j) => j + "号筷 · " + (p < 0 ? "空" : "归" + p + "号"),
            ),
            vars: { 完成: state.filter((x) => x === 2).length },
          });
        }
        while (state.includes(0) || state.includes(1)) {
          let changed = false;
          for (let p = 0; p < n; p++) {
            if (state[p] === 2) continue;
            const pair = [p, (p + 1) % n];
            if (i) pair.sort((a, b) => a - b);
            const x = pair[state[p]];
            if (held[x] !== -1) {
              snap(1, p + " 号等 " + x + " 号筷");
              continue;
            }
            changed = true;
            held[x] = p;
            if (++state[p] === 2) {
              for (const j of pair) held[j] = -1;
              snap(2, p + " 号取得 " + x + " 号筷，吃完放回两支");
            } else snap(0, p + " 号取得 " + x + " 号筷");
          }
          if (!changed) {
            snap(3, "无人能取得第二支，形成等待环。");
            break;
          }
        }
        return out;
      },
      "至多 O(n²) 次尝试，资源表 O(n)，不含快照。",
    ),
  ),
  lab(
    "detect",
    "多实例资源检测",
    "两类资源。第一组为可用量，后续每组依次填持有 A、B 与当前请求 A、B。1～8 个进程，每项 0～99。",
    "0 0;1 0 0 1;0 1 1 0",
    "0 0;1 0 0 1;0 1 1 0;1 0 0 0",
    [
      "排除零持有者",
      "查找请求不超过可用量的持有者",
      "加回原持有量",
      "报告剩余持有者",
    ],
    (input) => {
      check(input.length < 200);
      const rows = input
        .trim()
        .split(/[;；]/)
        .map((s) => {
          const row = s.trim().split(/\s+/);
          check(row.every((x) => /^\d{1,2}$/.test(x)));
          return row.map(Number);
        });
      const work = rows.shift()!;
      check(
        work.length === 2 &&
          rows.length >= 1 &&
          rows.length <= 8 &&
          rows.every((r) => r.length === 4),
      );
      const total = work.map((n, j) => rows.reduce((x, r) => x + r[j], n));
      check(
        rows.every((r) => total.every((n, j) => r[j] + r[j + 2] <= n)),
        "单进程持有与请求之和不可超过系统总量。",
      );
      const done = rows.map((r) => !r[0] && !r[1]),
        out: Frame[] = [];
      function snap(line: number, text: string) {
        out.push({
          line,
          text,
          cells: rows.map(
            (r, j) =>
              "P" +
              (j + 1) +
              " " +
              (done[j] ? "已排除" : "求 " + r.slice(2).join(",")),
          ),
          vars: { Work: work.join(",") },
        });
      }
      snap(0, "无资源持有者不会卡住其他进程，预先排除。");
      while (true) {
        const j = rows.findIndex(
          (r, i) => !done[i] && r[2] <= work[0] && r[3] <= work[1],
        );
        if (j < 0) break;
        done[j] = true;
        work[0] += rows[j][0];
        work[1] += rows[j][1];
        snap(
          2,
          "P" + (j + 1) + " 可完成，归还 " + rows[j].slice(0, 2).join(","),
        );
      }
      snap(
        3,
        done.every(Boolean)
          ? "未检测到死锁"
          : "死锁进程 " +
              rows
                .map((_, j) => (done[j] ? "" : "P" + (j + 1)))
                .filter(Boolean)
                .join("、"),
      );
      return out;
    },
    "固定两类资源，至多 O(n²) 次检查，标记表 O(n)。",
  ),
];
