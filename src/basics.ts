import type { Lesson, Quiz, Frame, Lab } from "./model";

function quiz(
  key: string,
  stem: string,
  options: string[],
  answer: number,
  analysis: string,
  reasons: string[],
  difficulty: Quiz["difficulty"] = 1,
): Quiz {
  return {
    id: "ds-basic-q-" + key,
    stem,
    options,
    answer,
    analysis,
    reasons,
    difficulty,
  };
}

export const lessons: Lesson[] = [
  {
    id: "ds-basic-model",
    chapter: 1,
    title: "数据结构三要素",
    goal: "给出一个场景，能分别说清元素之间的关系、存放方式和允许的操作。",
    before: "知道“第一个”和“下一个”的含义即可，无需编程基础。",
    intro:
      "假设你要做一个音乐播放列表。一条歌曲记录是一个数据元素，歌名、时长等是组成这个元素的数据项。我们既要记住每首歌，也要知道播放到哪一首，下一首是谁。",
    analogy:
      "把歌曲各写在一张卡片上。可以将卡片依次排在桌面，也可以把它们分散放在抽屉里，在卡片上写下下一张的位置。两种安排都能播放同一个歌单。",
    definition:
      "数据结构可从逻辑结构、存储结构和数据运算三方面描述。逻辑结构描述元素间的逻辑关系，存储结构表示元素及其关系在计算机中的存放方式，数据运算规定能做什么以及怎样实现。",
    steps: [
      "先抽象关系。歌单按先后排列，属于线性结构。若只关注是否属于某组，可用集合。若按上下级分层或允许任意互联，可分别考虑树或图。",
      "再选择表示。顺序存储借助相邻位置体现次序，链式存储用指向其他位置的信息表示关系。常见方式还包括索引存储和散列存储。",
      "最后明确动作。比如在第二首后插歌，这是运算的要求。实际插入时，可以移动后续记录，也可以修改卡片上的指向。",
    ],
    formula: String.raw`r=\begin{cases}0& n=0\\ n-1& n\ge 1\end{cases}`,
    derive:
      "用 r 表示非循环歌单中“直接后继”关系的条数。每首歌最多贡献一条，最后一首没有下一首，所以非空时要减去 1。空歌单没有关系，单独处理。",
    example:
      "歌单里有甲、乙、丙三首歌，其存放位置分别为 7、2、9。把甲的下一首改成丙，再让丙接乙。哪些东西变了？",
    solution: [
      "原次序是甲→乙→丙，调整后是甲→丙→乙。直接后继关系发生改变，条数仍为 2。",
      "卡片位置没变，表示后继的内容要更新。前后仍采用链式存储，进行的是调整次序的运算。",
    ],
    trap: "“有先后”不代表“在内存里紧挨着”。交换两首歌的逻辑次序，也不一定要交换它们的物理位置。",
    focus: "读题时先圈出“关系”“地址”“动作”三个线索，再判断题目在问哪个层次。",
    summary: "先问谁和谁有关，再问关系怎样保存，最后问怎样读写这些数据。",
    related: ["ds-basic-linear", "ds-list", "ds-tree"],
    quiz: [
      quiz(
        "model",
        "为了按顺序播放，程序把每首歌及其下一首的存放地址放在一起。这句话最直接描述哪一项？",
        [
          "逻辑结构是树形",
          "采用链式存储",
          "只能在末尾插入",
          "采用连续的顺序存储",
        ],
        1,
        "每条记录保存后继地址，程序可以顺着地址找到下一首。这是链式存储的典型特征。",
        [
          "单条后继线索不能推出树形关系。",
          "记录中明确存了后继位置。",
          "是否允许插入由运算约定决定。",
          "没有要求相邻歌曲的记录连续存放。",
        ],
      ),
    ],
  },
  {
    id: "ds-basic-alg",
    chapter: 1,
    title: "算法的基本特征",
    goal: "能用具体反例辨别有穷性、确定性、可行性，并区分算法特征与评价标准。",
    before: "知道赋值表示把结果写回变量，例如 x ← x − 1。",
    intro:
      "给一堆东西排队可以有很多办法。要把办法交给计算机，就得说清输入了什么、每步究竟做什么、何时停下、最后交付什么。",
    analogy:
      "做菜时“再煮一会儿”不够明确。改成“每分钟检查一次，至多检查五次，达标即停，否则报告未熟”，执行条件和结束条件就都清楚了。",
    definition:
      "算法是解决特定问题的有限指令序列。基本特征是有穷性、确定性、可行性、输入和输出。可以有零个或多个输入，至少有一个输出。每步须明确且能在有限时间内完成，对每个合法输入都应在有限步后结束。",
    steps: [
      "先约定输入为非负整数 n，目标是求从 1 加到 n 的和，n 为 0 时约定结果为 0。",
      "把累加器 s 置 0。只要 n 大于 0，就将 n 加入 s，然后把 n 减 1。",
      "n 每轮减 1，且不会越过 0，因此循环一定结束。结束后输出 s。假设存储范围足够。",
    ],
    formula: String.raw`2S=(1+n)+(2+n-1)+\cdots+(n+1)=n(n+1)\quad(n\ge1)`,
    derive:
      "把相同的和写成正序、倒序两排，逐列相加。每列都是 n+1，共 n 列，除以 2 得原和。这个公式可以独立检查累加结果。",
    example:
      "将循环写成“只要 n 不等于 0，就加上 n 并将 n 减 2”，合法输入仍是所有非负整数。这个过程总能结束吗？",
    solution: [
      "试 n 为 3。接下来 n 依次为 1、−1、−3，始终不能为 0。这里按数学整数讨论。",
      "有一个合法输入无法终止，就足以否定有穷性。即使把条件改成 n 大于 0，也会漏加偶数 2，仍未正确求和。",
    ],
    trap: "程序行数有限不保证运行步数有限。也不要把对每个输入都能停下与对每个输入都能给出正确结果混为一谈。",
    focus:
      "区分五个基本特征和评价目标。评价还涉及正确性、可读性、健壮性以及时间和空间效率。",
    summary:
      "先检查每一步是否明确、可做，再确认所有允许的输入都能得到输出并结束。",
    related: ["ds-time", "ds-basic-model"],
    quiz: [
      quiz(
        "alg",
        "下面哪一个过程最直接违反有穷性？",
        [
          "不读外部数据，直接输出 7 并停止",
          "依次打印 1 至一百万后停止",
          "x 从 1 开始，只要 x 为正就保持 x 不变并继续检查",
          "读入两个整数，输出较大者",
        ],
        2,
        "循环进入后，条件始终为真，没有退出机会。",
        [
          "零输入是允许的。",
          "次数很多，仍然有限。",
          "循环变量保持为 1，条件一直成立。",
          "明确规定相等时输出该共同值即可。",
        ],
      ),
    ],
  },
  {
    id: "ds-basic-linear",
    chapter: 2,
    title: "线性表的定义与操作",
    goal: "能画出线性表中的元素和空隙，判断给定位置能否读取、删除或插入。",
    before: "知道数据元素代表一条记录。",
    intro:
      "把几个同类型的元素按次序排成一行，这行里可以有重复的值。第几个说的是位置，值相同的两项仍能位于不同位置。",
    analogy:
      "电影院一排有 3 个座位，可以坐 3 个人。若能加装座椅，最左、最右以及每两个座位之间都能加，共 4 处。",
    definition:
      "线性表是具有相同数据类型的 n 个数据元素的有限序列。n 为表长，n 为 0 时是空表。非空表除首元素外各有一个直接前驱，除尾元素外各有一个直接后继。",
    steps: [
      "约定位序从 1 开始。初始化建立空表，判空检查表长是否为 0，求长返回元素个数。",
      "按位查找读取第 i 项，按值查找可约定返回第一个匹配项的位序。删除移除已有的第 i 项。",
      "插入到第 i 位，表示让新元素成为新的第 i 项，旧第 i 项及后续元素的位序均加 1。",
    ],
    formula: String.raw`1\le i_{\mathrm{read,delete}}\le n,\qquad 1\le i_{\mathrm{insert}}\le n+1`,
    derive:
      "读取和删除选的是已有元素，共 n 个。插入选的是空隙，每个元素前有一个空隙，表尾再多一个。空表也有唯一的插入位置 1。",
    example:
      "表为 (4,7,4)，先删第 1 项，然后在第 3 位插入 8。此时第一个 4 在第几位？",
    solution: [
      "删除后剩下 (7,4)，表长为 2。",
      "第 3 位恰好是末尾空隙，插入后为 (7,4,8)。对照新表可知 4 在第 2 位。",
    ],
    trap: "位序从 1 开始，C 数组下标从 0 开始。读取第 i 项时，顺序表通常访问下标 i−1。",
    focus:
      "操作连续出现时，每做完一步都要更新表长，再检查下一步的位序是否合法。",
    summary:
      "有 n 项，就有 n 个可删除位置和 n+1 个逻辑插入位置。具体存储还可能有容量限制。",
    related: ["ds-basic-model", "ds-array", "ds-list"],
    quiz: [
      quiz(
        "linear",
        "长度为 5 的线性表使用从 1 开始的位序，存储空间充足。下列哪步合法？",
        ["读取第 0 项", "在第 6 位插入", "删除第 6 项", "在第 7 位插入"],
        1,
        "现有位序为 1 至 5，新元素可以插入第 1 至 6 位。",
        [
          "0 不是合法位序。",
          "第 6 位就是追加。",
          "第 6 项尚不存在。",
          "第 7 位与表尾之间会留出空洞。",
        ],
      ),
    ],
  },
  {
    id: "ds-basic-double",
    chapter: 2,
    title: "双链表",
    goal: "能在已知结点后插入新结点，检查正反两个方向是否仍可通行。",
    before: "读过单链表插入，知道 p->next 表示 p 指向的结点中记录的后继位置。",
    intro:
      "单链表顺着箭头往后走很方便，但只知道一个结点时，通常无法立即找到它的前一项。再留一个字段记录前驱，就能双向走动。",
    analogy:
      "列车车厢前后各有连接器。两节车厢之间加一节时，新车厢两头要接好，原来两节车厢也要重新接到新车厢。",
    definition:
      "双链表的结点包含数据、前驱指针 prior 和后继指针 next。这里讨论无头结点的非循环双链表，首结点的 prior 和尾结点的 next 均为空。",
    steps: [
      "设在 p 后插入新结点 s。先用 q 保存 p 原来的后继，尾部插入时 q 为空。",
      "令 s 的 prior 指向 p，next 指向 q。若 q 非空，将 q 的 prior 改指 s。",
      "让 p 的 next 指向 s。若另有尾指针且 q 为空，尾指针也应更新。删除中间结点时，则让前后邻居相互指向，再释放被删结点。",
    ],
    formula: String.raw`q=p\!\to\!next\ne\mathrm{NULL}\Rightarrow q\!\to\!prior=p`,
    derive:
      "沿每对相邻结点的正向边走一步，再沿反向边走一步，应回到出发点。若有 n 个结点且 n 大于 0，相邻关系有 n−1 对，非空方向指针共 2(n−1) 个。",
    example:
      "原链为 A ⇄ B ⇄ C，在 B 后插入 X。若忘记更新 C 的 prior，怎样发现问题？",
    solution: [
      "从 A 顺着 next 走，依次看到 A、B、X、C，表面正常。",
      "从 C 沿 prior 走却直接到 B，漏过 X。应把 C 的 prior 改指 X，再检查 X 的 prior 是否指向 B。",
    ],
    trap: "若没有用临时变量保存旧后继，先把 p 的 next 改成 s，再把它赋给 s 的 next，会使 s 指向自己。",
    focus:
      "分清指针修改与定位开销，已知 p 后插入只需常数次改指针，按位序找 p 则可能要遍历。",
    summary:
      "先保留旧邻居，再接新结点，最后双向核验。遇到空指针不能继续访问其字段。",
    related: ["ds-list", "ds-basic-linear"],
    quiz: [
      quiz(
        "double",
        "无头、非循环双链表恰有 5 个数据结点，仅统计它们的 prior 和 next 字段，非空指针有几个？",
        ["4", "5", "8", "10"],
        2,
        "5 个结点之间有 4 对相邻关系，每对贡献两个非空指针。",
        [
          "仅算了一个方向。",
          "误认为每个结点恰有一个非空字段。",
          "10 个字段去掉表头和表尾的两个空字段。",
          "包含了两个空字段。",
        ],
        2,
      ),
    ],
  },
  {
    id: "ds-basic-queue",
    chapter: 3,
    title: "队列与链队",
    goal: "能够模拟先进先出，并解释带头结点的链队为什么在删掉最后一项时还要改队尾。",
    before: "已理解线性表和单链表的后继指针。",
    intro:
      "有人先加入，就排在后来者前面。队列在一端加入、另一端取出，因此最早进入且尚未离开的人总是最先被服务。",
    analogy:
      "打印机顺序处理任务。新任务放到等待名单最后，打印机取走最早提交的任务。",
    definition:
      "队列是只允许在队尾插入、在队头删除的线性表，遵循先进先出。链队用链式存储实现队列。这里令 front 固定指向不存数据的头结点，rear 指向最后一个结点。",
    steps: [
      "初始化时，front 和 rear 都指向头结点，头结点的 next 为空。",
      "入队时建立新结点并将其 next 置空，旧队尾的 next 指向它，再把 rear 移到新结点。",
      "出队前检查是否为空。若非空，保存首个数据结点，让头结点跳过它。若删掉的就是队尾，将 rear 退回头结点，最后释放旧结点。",
    ],
    formula: String.raw`n_{\rm final}=n_{\rm initial}+E-D\ge 0`,
    derive:
      "每次成功入队 E 计一次使长度加 1，每次成功出队 D 计一次使长度减 1。失败的请求不改变长度。每一步都要检查是否有数据能出队。",
    example:
      "空链队依次入 A、入 B、出队、出队、入 C。最后一次入队前，rear 应指向哪里？",
    solution: [
      "两次入队后 A 在 B 前。第一次出队移走 A，第二次移走 B。",
      "此时没有数据结点，rear 必须指向头结点。随后 C 才能从正确的队尾接入。",
    ],
    trap: "队头指针和队头元素不是一回事。本约定下，首个数据结点是 front 指向结点的后继。",
    focus:
      "手画空队、一项队列、两项队列，尤其要检查最后一次出队后是否还有指针指向已释放的空间。",
    summary: "入尾出头，最后一项离开时，恢复初始空队状态。",
    related: ["ds-list", "ds-basic-ring", "ds-stack"],
    quiz: [
      quiz(
        "queue",
        "带头结点的链队中只有一个数据结点。front 固定指向头结点。成功出队后应满足什么条件？",
        [
          "rear 仍指向被删数据结点",
          "front 和 rear 均为空指针",
          "front 与 rear 均指向头结点，头结点的 next 为空",
          "头结点的 next 指向自身",
        ],
        2,
        "出队操作保留头结点，最后一项离开时必须恢复空链队的指针关系。",
        [
          "该结点已释放，不能作为队尾。",
          "头结点仍存在。",
          "此时队列恢复到初始化状态。",
          "本题采用非循环链队。",
        ],
      ),
    ],
  },
  {
    id: "ds-basic-ring",
    chapter: 3,
    title: "循环队列",
    goal: "会按指定队首、队尾约定判断空满，计算绕回数组开头后的队长。",
    before: "知道队列先进先出，知道余数运算，例如 7 除以 5 余 2。",
    intro:
      "若队列存进数组，每出一个元素，队首往右走一步。即使前面的格子已经腾空，队尾也可能走到数组末端。让下标从末端回到 0，就能再次利用前面的格子。",
    analogy:
      "环形跑道上有 m 个编号点，从最后一点再向前一步就回到 0 号点。队头、队尾像两个沿同方向运动的标记。",
    definition:
      "本课用长为 m 的数组，front 指向队头元素，rear 指向下一次入队的位置。约定牺牲一个存储单元，front 与 rear 相等表示空队。",
    steps: [
      "初始 front 和 rear 都是 0。每次前进一步都先加 1，再对 m 取余。",
      "入队先看 rear 再走一步是否撞到 front，若会撞到就判满。否则先写入 rear 所指格子，再推进 rear。",
      "出队先判空。非空时读取 front 所指数据，再推进 front。无需移动其他元素。",
    ],
    formula: String.raw`L=(rear-front+m)\bmod m,\quad 0\le L\le m-1`,
    derive:
      "若队尾未绕回，长度是 rear−front。若已绕回，先走 m−front 步到 0，再走 rear 步。统一加上 m 再取余即可。牺牲一格后，长度不可能为 m，余数 0 只代表空队。",
    example:
      "数组大小为 6，front 为 4，rear 为 2。现有几个元素？还能成功入队几次？",
    solution: [
      "沿队首向后走，已有元素占用 4、5、0、1 号格，长度为 (2−4+6) mod 6 = 4。",
      "最多存 5 项，仍能入队 1 次。新元素写入 2 号格，rear 变成 3，再前进一步就是 front，因此队满。",
    ],
    trap: "若题目让 rear 指向最后一个已有元素，或采用计数器区分空满，不能直接套用本课公式。",
    focus: "先写清指针含义、数组长度、是否牺牲一格，再推导判空判满条件。",
    summary:
      "加一取余负责回绕，空出一格负责区分空满，沿环从 front 走到 rear 的步数就是长度。",
    related: ["ds-basic-queue", "ds-array"],
    quiz: [
      quiz(
        "ring",
        "长为 8 的循环队列牺牲一格，front 指向队头元素，rear 指向下一写入位置。front=6，rear=1，连续成功出队两次后，队长和 front 分别是多少？",
        ["1 和 0", "1 和 1", "2 和 0", "3 和 6"],
        0,
        "原来占用 6、7、0 三格。依次移走 6、7 号格中的两项，只剩 0 号格。",
        [
          "队首两次推进后正好绕回 0。",
          "队首若等于 1 就与队尾重合，表示空队。",
          "把下一写入位置也算成已有元素。",
          "这是执行出队之前的状态。",
        ],
        2,
      ),
    ],
  },
];
function parse(raw: string) {
  if (raw.length > 200 || !/^\s*\d{1,2}(\s+(?:\d{1,2}|-)){1,30}\s*$/.test(raw))
    throw Error("请输入首个参数和 1～30 条指令，用空格分隔。");
  return raw.trim().split(/\s+/);
}
const ring: Lab = {
  id: "ds-basic-lab-ring",
  lesson: "ds-basic-ring",
  title: "循环队列回绕与判满",
  hint: "首数为数组长度 2～12，后续 0～99 表示入队，减号表示出队。空出一格。",
  initial: "5 1 2 3 4 5 - - 6 7 -",
  random: () =>
    [
      3 + Math.floor(Math.random() * 6),
      ...Array.from({ length: 12 }, () =>
        Math.random() < 0.4 ? "-" : Math.floor(Math.random() * 99),
      ),
    ].join(" "),
  code: [
    "front = rear = 0",
    "if ((rear+1)%m == front) 拒绝入队",
    "a[rear] = x; rear = (rear+1)%m",
    "if (front == rear) 拒绝出队",
    "x = a[front]; front = (front+1)%m",
  ],
  complexity: "每次操作 O(1)，存储 O(m)，不计回放。",
  run(raw) {
    const [size, ...ops] = parse(raw),
      m = +size;
    if (m < 2 || m > 12) throw Error("长度应为 2～12");
    const a = Array<string>(m).fill("空"),
      frames: Frame[] = [];
    let front = 0,
      rear = 0;
    function emit(line: number, text: string, j: number) {
      frames.push({
        line,
        text,
        cells: a.map((v, i) => i + "号 " + v),
        active: [j],
        vars: { front, rear, 队长: (rear - front + m) % m },
      });
    }
    emit(0, "指针重合，队列为空。", 0);
    for (const op of ops) {
      if (op === "-") {
        if (front === rear) emit(3, "队空，无法出队。", front);
        else {
          const j = front,
            v = a[j];
          a[j] = "空";
          front = (front + 1) % m;
          emit(4, v + " 出队。", j);
        }
      } else if ((rear + 1) % m === front)
        emit(1, "队满，不能写入 " + op + "。", rear);
      else {
        const j = rear;
        a[j] = op;
        rear = (rear + 1) % m;
        emit(2, op + " 入队。", j);
      }
    }
    return frames;
  },
};
const double: Lab = {
  id: "ds-basic-lab-double",
  lesson: "ds-basic-double",
  title: "双链表接入新结点",
  hint: "输入旧链长度 1～10 和前驱位序，例如 4 2。每格按“前驱 ← 本结点 → 后继”显示，X 独立存放。",
  initial: "4 2",
  random: () => {
    const n = 1 + Math.floor(Math.random() * 9);
    return n + " " + (1 + Math.floor(Math.random() * n));
  },
  code: [
    "q = p->next",
    "s->prior = p",
    "s->next = q",
    "if (q) q->prior = s",
    "p->next = s",
  ],
  complexity:
    "已知前驱后插入 O(1)，按位序定位最坏 O(n)，辅助空间 O(1)，不计回放。",
  run(raw) {
    const [n, p, ...rest] = parse(raw).map(Number);
    if (!(n >= 1 && n <= 10 && p >= 1 && p <= n && !rest.length))
      throw Error("请输入长度与合法前驱位序");
    const names = Array.from({ length: n }, (_, i) => String(i + 1)),
      prev = ["∅", ...names.slice(0, -1), "∅"],
      next = [...names.slice(1), "∅", "∅"],
      q = next[p - 1],
      frames: Frame[] = [];
    function emit(line: number, text: string, i: number) {
      frames.push({
        line,
        text,
        cells: [...names, "X"].map(
          (v, k) => prev[k] + " ← " + v + " → " + next[k],
        ),
        active: [i],
        vars: { p, q },
      });
    }
    emit(0, "保留原后继 q。", p - 1);
    prev[n] = String(p);
    emit(1, "X 指回前驱。", n);
    next[n] = q;
    emit(2, "X 接到原后继。", n);
    if (p < n) {
      prev[p] = "X";
      emit(3, "原后继向前指到 X。", p);
    }
    next[p - 1] = "X";
    emit(4, "前驱接入 X，正反向连接完成。", p - 1);
    return frames;
  },
};
const sum: Lab = {
  id: "ds-basic-lab-sum",
  lesson: "ds-basic-alg",
  title: "累加过程与终止条件",
  hint: "输入整数 0～50，观察每轮 n 和累计和的变化。",
  initial: "5",
  random: () => String(Math.floor(Math.random() * 20)),
  code: ["s = 0", "while (n > 0) { s += n; n--; }", "return s"],
  complexity: "时间 O(n)，辅助空间 O(1)。",
  run(raw) {
    if (!/^\d{1,2}$/.test(raw) || +raw > 50) throw Error("请输入 0～50");
    let n = +raw,
      s = 0;
    const frames: Frame[] = [];
    function emit(line: number, text: string) {
      frames.push({
        line,
        text,
        cells: ["待加上限 " + n, "累计 " + s],
        vars: { n, s },
      });
    }
    emit(0, "从 0 开始。");
    while (n) {
      const v = n;
      s += n--;
      emit(1, "加上 " + v + "，再把待加上限减一。");
    }
    emit(2, "循环终止，输出 " + s + "。");
    return frames;
  },
};
export const labs: Lab[] = [sum, double, ring];

// Use physical addresses as stable identities even after the order changes.
labs.unshift({
  id: "ds-basic-lab-playlist",
  lesson: "ds-basic-model",
  title: "歌单顺序与存放地址",
  hint: "输入甲、乙、丙的三个不同地址（1～99），以空格分隔。观察把丙移到甲和乙之间时，哪些信息会改变。",
  initial: "7 2 9",
  random: () => {
    const x = 1 + Math.floor(Math.random() * 30);
    return [x + 35, x, x + 60].join(" ");
  },
  code: [
    "记录地址和后继",
    "将丙接到甲之后、乙之前（整体变更）",
    "从首地址沿后继读取",
  ],
  complexity: "本例固定为三首歌。长度为 n 的链表完整遍历需要 Θ(n) 时间。",
  run(raw) {
    const a = raw.trim().split(/\s+/);
    if (
      a.length !== 3 ||
      new Set(a).size !== 3 ||
      !a.every((x) => /^[1-9]\d?$/.test(x))
    )
      throw Error("请输入三个不同的地址，范围 1～99。");
    const names = ["甲", "乙", "丙"];
    function show(order: number[]) {
      return [0, 1, 2].map(
        (i) =>
          names[i] +
          " @" +
          a[i] +
          " → " +
          (a[order[order.indexOf(i) + 1]] ?? "结束"),
      );
    }
    const cells = show([0, 2, 1]);
    return [
      {
        line: 0,
        cells: show([0, 1, 2]),
        text: "甲指向乙，乙指向丙。@ 后面是地址，箭头右侧是下一首的地址。",
        vars: { 播放次序: "甲 → 乙 → 丙" },
      },
      {
        line: 1,
        cells,
        text: "三张卡片都留在原地址。修改它们的后继，乙现在是最后一首。",
        active: [0, 1, 2],
      },
      ...[0, 2, 1].map((i, j) => ({
        line: 2,
        cells,
        active: [i],
        text:
          "读地址 " +
          a[i] +
          "，播放" +
          names[i] +
          "。" +
          (j === 2 ? "没有后继，结束。" : "根据箭头找下一首。"),
        vars: { 已经播放: ["甲", "甲 → 丙", "甲 → 丙 → 乙"][j], 关系条数: 2 },
      })),
    ];
  },
});
