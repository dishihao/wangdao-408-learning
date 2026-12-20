import type { Lab, Frame, Lesson, Quiz } from "./model";

function question(
  key: string,
  stem: string,
  options: string[],
  answer: number,
  analysis: string,
  reasons: string[],
  difficulty: Quiz["difficulty"] = 2,
): Quiz {
  return {
    id: "co-plus-q-" + key,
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
    id: "co-plus-cycle",
    title: "指令周期",
    chapter: 5,
    goal: "跟踪一条访存指令，说明每一次读取取回的究竟是什么。",
    before: "内存可以按地址读写。寄存器是处理器里的小存放位置。",
    intro:
      "指令和数据都能存入内存。处理器先用程序计数器 PC 指向的地址找出命令，再根据命令找到要计算的数据。",
    analogy:
      "你按清单编号拿到一张取货单。单上可能直接写着货架号，也可能只写了存放货架号的信箱号。第二种情况要多跑一趟。",
    definition:
      "指令周期是取出并执行一条指令所需的过程。传统多周期模型通常划分取指、可选的间址、执行和条件性的中断处理。机器周期和时钟周期是更细的计时层次，具体划分由实现决定。",
    steps: [
      "取指。按 PC 读内存，结果送入指令寄存器 IR。顺序 PC 按本条指令占用的编址单位数增加。",
      "译码。辨认操作和寻址方式。直接寻址时地址字段就是有效地址，一级存储器间接寻址时还需读一次指针。",
      "执行。以加载指令为例，读有效地址处的数据，写入目的寄存器。",
      "在规定的边界检查可响应的中断。没有可响应的请求时继续取指。",
    ],
    formula: String.raw`N_{\mathrm{read}}=1+k+1,\qquad PC_{\mathrm{seq}}=PC+L`,
    derive:
      "只考虑一条加载指令，假定取整条指令、取一个指针和读一个数据各需一次逻辑读。两端各一次，中间为 k 级间址。L 是指令长度，以地址单位计。忽略缓存、地址翻译和中断。",
    example:
      "按字节编址，PC 为 120，指令占 4 字节。执行一级间接加载，字段为 40，M[40] 为 80，M[80] 为 9。求顺序 PC、读次数和加载结果。",
    solution: [
      "取指读 M[120]，顺序 PC 更新到 124。",
      "读 M[40] 得到地址 80，再读 M[80] 得到 9。",
      "合计 3 次逻辑读，写入寄存器的是 9。",
    ],
    trap: "顺序 PC 的增量要看编址单位。读出指针时只拿到了地址，还没读到最终数据。",
    focus: "逐次标注取指、取指针、取操作数，并检查题目是否只问执行阶段。",
    summary: "取指找命令，间址找地址，加载取数据。",
    related: ["co-addr", "co-plus-path"],
    quiz: [
      question(
        "cycle",
        "按字编址，单字指令位于 26 号单元。加载指令直接寻址，一字数据位于 35 号单元。含取指，顺序 PC 和逻辑读次数分别为多少？",
        ["27，1 次", "27，2 次", "30，2 次", "27，3 次"],
        1,
        "取完一个字后 PC 加 1。随后直接读第 35 号单元，无需另取指针。",
        [
          "少计取指或读数据。",
          "一次取指、一次读数据。",
          "按字编址时一个字只占一个地址。",
          "直接寻址没有间址读。",
        ],
        1,
      ),
    ],
  },
  {
    id: "co-plus-path",
    title: "数据通路",
    chapter: 5,
    goal: "能把一条加法指令拆成单总线上互不冲突的微操作。",
    before: "知道寄存器暂存数据，算术逻辑单元 ALU 能执行加减。",
    intro:
      "两个数要相加，必须同时到达 ALU 的两个输入端。若处理器内部只有一条共享传输线，可以先把第一个数放到输入暂存器 Y。",
    analogy:
      "传菜口一次只让一盘菜通过。先把一盘放上旁边的桌子，第二盘到时两盘就齐了。",
    definition:
      "数据通路是寄存器、运算部件和互连线路等组成的数据传送与处理路径。控制器发出信号，决定本拍谁输出、谁接收、执行何种运算。",
    steps: [
      "本模型中每拍只能有一个来源驱动总线，可有多个接收者。先让 R1 驱动总线，拍末 Y 锁存。",
      "下一拍由 R2 驱动总线。ALU 同时看见 Y 和总线值，结果在拍末进入 Z。",
      "Z 经总线送回 R1。暂存结果能避免上一拍的 R2 和 ALU 争用总线。",
    ],
    formula: String.raw`R_1'=(R_1+R_2)\bmod 2^w`,
    derive:
      "w 位结果寄存器保留低 w 位，丢掉的高位是整倍的 2 的 w 次方。对无符号数，完整和达到这个模数时产生进位。",
    example:
      "8 位无符号寄存器中 R1＝240，R2＝22。按上述模型执行 R1 ← R1＋R2，求每拍的数据。",
    solution: [
      "第 1 拍，总线值 240，Y 记住 240。",
      "第 2 拍，总线值 22，完整和 262。Z 留下 262−256＝6，进位为 1。",
      "第 3 拍，总线值 6，写回 R1。R2 保持 22。",
    ],
    trap: "本模型执行阶段用三拍，不能把它推广成所有 CPU 的完整指令周期。无符号进位与有符号溢出也要分别判断。",
    focus: "看图先找总线驱动源、锁存时机和 ALU 的输入路径。",
    summary: "先暂存操作数，再形成结果，最后写回。",
    related: ["co-add", "co-bus", "co-plus-cycle"],
    quiz: [
      question(
        "path",
        "单总线 CPU 中，Y 接 ALU 第一输入，第二输入接总线，Z 锁存结果。已完成 Y ← R1，下一拍计算 R1−R2 应怎样操作？",
        [
          "R1、R2 同时驱动总线",
          "由 Z 驱动总线，R2 接收",
          "R2 驱动总线，Z 锁存 Y−总线值",
          "R2 驱动总线，Z 锁存总线值−Y",
        ],
        2,
        "Y 已提供被减数，只需把减数 R2 送到另一输入，并使 Z 保存差。",
        [
          "两个不同来源会冲突。",
          "尚未形成正确结果，而且会覆盖减数。",
          "两个操作数都已到位，方向正确。",
          "减法不能交换次序。",
        ],
      ),
    ],
  },
  {
    id: "co-plus-hazard",
    title: "数据与控制冒险",
    chapter: 5,
    goal: "画出五级流水中等待数据和丢弃错误路径所增加的拍数。",
    before:
      "熟悉取指 IF、译码读寄存器 ID、执行 EX、访存 MEM、写回 WB 五个阶段。",
    intro:
      "流水线允许多条指令同时处在不同阶段。后一条可能急着用还没算好的数据，也可能已经沿着错误的分支取了指令。",
    analogy:
      "装订员必须等排版完成才能装订。若出版方向临时改变，已经排好的错误章节还要撤掉。",
    definition:
      "数据冒险指操作数依赖使预定时刻得不到正确数据。控制冒险来自下一条指令地址尚未确定。多个阶段同时争用同一硬件资源则是结构冒险。",
    steps: [
      "先标出生产者结果可用时刻和消费者需要时刻。算术结果在 EX 末可用，加载结果要到 MEM 末。",
      "有完整旁路时，算术结果能直接送给下一拍进入 EX 的指令。紧邻的加载后使用仍需停一拍。",
      "没有旁路时，若 WB 前半拍写、ID 后半拍读，消费者可在生产者 WB 同拍读到新值。",
      "静态预测不跳转，分支在 EX 末判定为跳转时，已进入 ID 和 IF 的两条顺序指令都必须冲刷。",
    ],
    formula: String.raw`C=n+4+s+f`,
    derive:
      "五级流水的首条指令需要五拍，其余 n−1 条理想情况下每条增加一拍。再加无法重叠的停顿 s 和错误路径损失 f。这里只统计最终保留的 n 条指令。",
    example:
      "10 条有效指令，完整旁路。两次紧邻的加载后使用，一次预测不跳转却在 EX 末跳转，损失均不重叠，求总拍数。",
    solution: [
      "无冒险时 10＋4＝14 拍。",
      "两次加载依赖共增加 2 拍，冲刷再增加 2 拍。",
      "共 18 拍，平均每条有效指令耗时 1.8 拍。",
    ],
    trap: "旁路能缩短传输路径，但不能提前造出尚未从存储器返回的数据。分支罚时取决于判定阶段和预测方式。",
    focus: "用时间表确认“末尾才可用”与“开头就要用”的差别。",
    summary: "数据未到就等待，方向猜错就冲刷。只累计没有重叠的额外拍。",
    related: ["co-pipe", "co-plus-path"],
    quiz: [
      question(
        "hazard",
        "五级顺序流水无旁路，WB 前半拍写、ID 后半拍读。连续两条算术指令，第二条在 ID 读取第一条结果，最少停几拍？",
        ["0", "1", "2", "3"],
        2,
        "第一条第 5 拍写回。第二条原计划第 3 拍读寄存器，实际第 5 拍才读到新值，推迟两拍。",
        [
          "无旁路不能直接使用 EX 结果。",
          "第 4 拍第一条仍在 MEM。",
          "第 5 拍读到新值。",
          "同拍先写后读，无需再等到第 6 拍。",
        ],
      ),
    ],
  },
  {
    id: "co-plus-irq",
    title: "异常与中断",
    chapter: 5,
    goal: "能区分当前指令引发的故障和设备请求，判断处理后从哪条指令恢复。",
    before: "知道 PC 标明将取指令的位置，处理器有用户态和内核态。",
    intro:
      "运行程序时，目标页可能还没调入内存，键盘也可能刚产生输入。两者都能使处理器暂时转去执行处理程序，但恢复位置不同。",
    analogy:
      "读书时遇到缺页，补齐后要重读当前页。若读完一页后接了电话，回来通常从下一页继续。",
    definition:
      "异常通常由执行当前指令同步引发。外部中断由处理器外部事件异步触发。精确异常模型要求能确定已完成和未完成的指令边界。",
    steps: [
      "判断事件来源和指令是否已经完成。可恢复缺页故障要求能够重新执行当前指令。",
      "对可屏蔽外部请求，在允许响应的指令边界检查使能、屏蔽和优先条件。本模型将被禁止的请求保持为待处理。",
      "硬件保存恢复所需的地址与状态，转入处理程序。软件按需保存通用寄存器。",
      "处理结束恢复现场，通过专用返回机制恢复程序状态和执行位置。不可恢复的异常可能导致进程终止。",
    ],
    formula: String.raw`PC_{\mathrm{return}}=\begin{cases}P&\text{fault}\\P+L&\text{sequential interrupt}\end{cases}`,
    derive:
      "若位于 P 的指令需重试，就以 P 为恢复地址。若该顺序指令已完成，其长度为 L 个地址单位，则下一执行位置是 P＋L。本例不含分支和延迟槽。",
    example:
      "地址 400 处是长 4 字节的顺序加载指令，按字节编址。比较可恢复缺页与完成该指令后响应的外部中断。",
    solution: [
      "缺页使加载尚未完成，调页后应回到 400 重试。",
      "外部中断发生在加载已完成的边界，恢复到 404。",
    ],
    trap: "关可屏蔽外部中断通常不能阻止同步故障。也不能笼统认为一切异常都返回当前指令。",
    focus: "题目若给具体体系结构，优先使用其保存 PC 的规则。",
    summary: "先确认事件来源和完成边界，再选恢复地址。",
    related: ["co-plus-cycle", "co-plus-driven"],
    quiz: [
      question(
        "irq",
        "精确异常模型下，某条加载指令在地址 88 发生可恢复缺页。调页成功后，为完成这次加载应从哪里继续？",
        ["地址 88", "一定是地址 92", "缺失页的物理基址", "中断向量表首地址"],
        0,
        "缺页使本条加载尚未完成，需要在原指令处重试。",
        [
          "重试原指令。",
          "跳向下一条可能漏掉本次加载。",
          "数据所在位置不等于程序恢复位置。",
          "向量表用于查找处理入口。",
        ],
        1,
      ),
    ],
  },
  {
    id: "co-plus-driven",
    title: "中断驱动",
    chapter: 7,
    goal: "根据设备数据率、每次服务量和服务开销，估算中断占用的 CPU 时间。",
    before: "理解主频和时钟周期，知道外部中断可以暂时改变执行流程。",
    intro:
      "设备准备好数据后，可以主动请求处理器服务。CPU 在等待期间可以做别的工作，频繁进入和退出处理程序仍会消耗时间。",
    analogy:
      "前台每到一个包裹就叫你一次，与累计一箱再叫你一次，搬运总量相同，来回次数却不同。",
    definition:
      "中断驱动输入输出中，设备发出请求，CPU 响应并运行服务程序，程序负责检查状态、搬运数据和确认请求。",
    steps: [
      "统一速率单位。每秒字节数除以每次搬运字节数，得到稳态每秒请求数。",
      "把每次固定开销和逐字节搬运开销相加，得到一次服务的总拍数。",
      "总需求拍数除以每秒可用拍数，判断处理器能否长期跟上。",
    ],
    formula: String.raw`U=\frac{R}{B}\frac{a+bB}{f}=\frac{Ra}{Bf}+\frac{Rb}{f}`,
    derive:
      "速率 R 字节每秒，每 B 字节一次中断。固定花费 a 拍，每字节另需 b 拍。每秒的总需求为 R/B 乘以 a＋bB，除以主频 f 得占用比例。假定连续稳态、无重试。",
    example:
      "设备每秒送入 200 000 字节，CPU 为 10 MHz。每 20 字节一次中断，固定开销 100 拍，每字节搬运 5 拍，求 CPU 占用。",
    solution: [
      "每秒 10 000 次中断，每次 100＋20×5＝200 拍。",
      "每秒需 2 000 000 拍，占 10 000 000 拍的 20%。",
    ],
    trap: "批量增加只能摊薄固定开销，也可能增加首字节等待时间。需求超过 100% 表示无法稳定服务。",
    focus: "区分 CPU 逐批搬运和 DMA 直接搬运，留意每次服务量。",
    summary: "按次算固定成本，按字节算搬运成本。",
    related: ["co-plus-irq", "co-dma", "co-time"],
    quiz: [
      question(
        "driven",
        "持续输入 120 000 B/s，每 30 B 中断一次，每次总共花 500 拍。CPU 主频 40 MHz，中断占用率为多少？",
        ["0.5%", "5%", "15%", "50%"],
        1,
        "每秒 4 000 次，共花 2 000 000 拍。除以 40 000 000 得 0.05。",
        [
          "少算一个数量级。",
          "0.05 即 5%。",
          "对应每批 10 字节，题中为 30。",
          "多算一个数量级。",
        ],
      ),
    ],
  },
];
const rand = (n: number) => Math.floor(Math.random() * n);
function read(s: string, limits: number[]) {
  const parts = s.trim().split(/[ ,，]+/);
  if (
    parts.length !== limits.length ||
    parts.some((p, i) => !/^\d{1,8}$/.test(p) || Number(p) > limits[i])
  )
    throw Error("请按提示输入指定数量和范围的非负整数。");
  return parts.map(Number);
}
export const labs: Lab[] = [
  {
    id: "co-plus-load-lab",
    lesson: "co-plus-cycle",
    title: "直接与间接加载",
    hint: "依次输入模式（0 直接、1 一级间接）、指令字地址 PC、地址字段 A、M[A]、M[M[A]]，其余值均为 0～255。按字编址，单字指令，PC 不回绕。直接模式忽略末项。",
    initial: "1 120 40 80 9",
    random: () =>
      [rand(2), 100 + rand(40), rand(50), 50 + rand(50), rand(256)].join(" "),
    complexity: "固定最多三次逻辑读，额外空间 O(1)。",
    code: [
      "IR ← M[PC]，PC ← PC+1",
      "EA ← IR 地址字段",
      "若间接，EA ← M[EA]",
      "R ← M[EA]",
    ],
    run(s) {
      const [ind, pc, a, b, c] = read(s, [1, 255, 255, 255, 255]);
      if (
        pc === 255 ||
        pc === a ||
        (ind && b === pc) ||
        (ind && a === b && b !== c)
      )
        throw Error("请避免 PC 越界或指向数据。相同地址的内容必须一致。");
      const fs: Frame[] = [];
      function snap(line: number, text: string, ea?: number, r?: number) {
        fs.push({
          line,
          text,
          cells: [
            "PC=" + (pc + 1),
            "IR=LOAD " + a,
            "EA=" + (ea ?? "未知"),
            "R=" + (r ?? "未写"),
          ],
          active: [[0, 1], [2], [2], [3]][line],
          vars: {
            逻辑读次数: 1 + Number(line >= 2 && !!ind) + Number(line === 3),
          },
        });
      }
      snap(0, "取出加载指令。这里一条指令占一个字，顺序 PC 加一。");
      snap(
        1,
        ind ? "地址字段指向存放指针的位置。" : "直接使用地址字段作为有效地址。",
        a,
      );
      if (ind) snap(2, "读指针 M[" + a + "] 得到 " + b + "。", b);
      snap(3, "按最终地址读出操作数并写入寄存器。", ind ? b : a, ind ? c : b);
      return fs;
    },
  },
  {
    id: "co-plus-path-lab",
    lesson: "co-plus-path",
    title: "单总线加减法",
    hint: "依次输入运算（0 加、1 减）、R1、R2。寄存器为 8 位无符号整数 0～255，只演示执行阶段。",
    initial: "0 240 22",
    random: () => [rand(2), rand(256), rand(256)].join(" "),
    complexity: "固定三拍，额外空间 O(1)。",
    code: ["R1out，Yin", "R2out，ALU 运算，Zin", "Zout，R1in"],
    run(s) {
      const [sub, a, b] = read(s, [1, 255, 255]),
        raw = sub ? a - b : a + b,
        z = (raw + 256) % 256;
      const flag = sub ? "借位" : "进位";
      return [
        "R1 驱动总线，Y 在拍末锁存。",
        "R2 驱动总线，ALU 计算 " +
          a +
          (sub ? "−" : "+") +
          b +
          "＝" +
          raw +
          "，Z 保留低八位。",
        "Z 驱动总线，结果写回 R1。",
      ].map((text, line) => ({
        text,
        line,
        cells: [
          "R1=" + (line === 2 ? z : a),
          "R2=" + b,
          "总线=" + [a, b, z][line],
          "Y=" + a,
          "Z=" + (line ? z : "未知"),
        ],
        active: [
          [0, 2, 3],
          [1, 2, 3, 4],
          [0, 2, 4],
        ][line],
        vars: {
          拍号: line + 1,
          [flag]: line ? Number(raw < 0 || raw >= 256) : "待计算",
        },
      }));
    },
  },
  {
    id: "co-plus-hazard-lab",
    lesson: "co-plus-hazard",
    title: "逐拍查看停顿与冲刷",
    hint: "模式（0 算术后立即使用、1 加载后立即使用、2 分支），完整旁路（1 有、0 无），分支实际跳转（1 是、0 否）。五级顺序流水只执行两条有效指令。预测不跳转，EX 末判定。WB 先写 ID 后读。",
    initial: "1 1 0",
    random: () => [rand(3), rand(2), rand(2)].join(" "),
    complexity:
      "固定两条有效指令，最多 8 拍。A 为首条，B 为下一条有效指令，错表示错误路径。",
    code: [
      "A 取指",
      "译码并取顺序指令",
      "检查依赖和跳转结果",
      "插入气泡或冲刷",
      "推进流水直到 B 写回",
    ],
    run(s) {
      const [mode, bypass, taken] = read(s, [2, 1, 1]);
      const flush = mode === 2 && !!taken,
        penalty = flush ? 2 : mode === 2 ? 0 : bypass ? mode : 2;
      const stages = ["IF", "ID", "EX", "MEM", "WB"];
      const frames: Frame[] = [];
      for (let t = 1; t <= 6 + penalty; t++) {
        const cells = stages.map((x) => x + " · 空");
        if (t <= 5) cells[t - 1] = stages[t - 1] + " · A";
        const k = flush ? t - 4 : t <= 3 ? t - 2 : Math.max(1, t - 2 - penalty);
        if (k >= 0 && k < 5) cells[k] = stages[k] + " · B";
        if (flush && t === 2) cells[0] = "IF · 错1";
        if (flush && t === 3) {
          cells[1] = "ID · 错1";
          cells[0] = "IF · 错2";
        }
        const stall = !flush && t >= 3 && t < 3 + penalty;
        const text =
          t === 1
            ? "A 进入取指。"
            : t === 2
              ? "按顺序取下一条指令。"
              : flush && t === 3
                ? "EX 末发现预测错误，丢弃错1和错2。"
                : flush && t === 4
                  ? "从目标地址重新取指。"
                  : stall
                    ? bypass
                      ? "加载数据要到下一拍末才可用，B 留在 ID。"
                      : "无旁路，B 在 ID 等待 A 写回。"
                    : t === 6 + penalty
                      ? "B 完成，共用 " + t + " 拍。"
                      : k === 1 && t === 5
                        ? "A 在 WB 先写，B 在 ID 后读。"
                        : k === 2 && mode !== 2 && bypass
                          ? "B 通过旁路取得 A 的结果。"
                          : "向下一级推进。";
        frames.push({
          text,
          line:
            t < 3 ? t - 1 : stall || (flush && t === 3) ? 3 : t === 3 ? 2 : 4,
          cells,
          active: cells.flatMap((x, i) => (x.endsWith("空") ? [] : [i])),
          vars: { 拍号: t, 额外拍数: t < 3 ? "待判定" : penalty },
        });
      }
      return frames;
    },
  },
  {
    id: "co-plus-irq-lab",
    lesson: "co-plus-irq",
    title: "中断边界和故障重试",
    hint: "事件（0 可恢复缺页、1 可屏蔽设备请求）、允许外部中断（0 否、1 是）、当前 PC（0～65531）。顺序指令长 4 字节，按字节编址。",
    initial: "0 1 400",
    random: () => [rand(2), rand(2), rand(200) * 4].join(" "),
    complexity: "固定一次事件，O(1)。假定请求保持，处理期间不嵌套。",
    code: [
      "尝试执行位于 P 的指令",
      "判断事件与可响应条件",
      "保存返回地址和状态，转处理入口",
      "完成处理并恢复现场",
      "恢复原程序",
    ],
    run(s) {
      const [external, enabled, p] = read(s, [1, 1, 65531]),
        r = external ? p + 4 : p;
      const fs: Frame[] = [
        { line: 0, text: "尝试执行当前指令。", cells: ["PC=" + p, "原程序"] },
      ];
      fs.push({
        line: 1,
        text: external
          ? "指令执行完毕，边界处检查设备请求。"
          : "当前指令缺页，尚未完成。",
        cells: ["恢复位置=" + r, enabled ? "允许外中断" : "禁止外中断"],
      });
      if (external && !enabled) {
        fs.push({
          line: 4,
          text: "请求保持待处理，本次不进入处理程序。",
          cells: ["PC=" + r, "请求待处理"],
        });
        return fs;
      }
      fs.push(
        {
          line: 2,
          text: "保存恢复位置和状态，进入内核处理程序。",
          cells: ["返回地址=" + r, "内核态"],
        },
        {
          line: 3,
          text: external
            ? "处理设备请求并确认，准备返回。"
            : "调入页面并更新映射，准备返回。",
          cells: ["返回地址=" + r, "恢复现场"],
        },
        {
          line: 4,
          text: external ? "继续下一条指令。" : "重试原指令。",
          cells: ["PC=" + r, "原程序"],
        },
      );
      return fs;
    },
  },
  {
    id: "co-plus-driven-lab",
    lesson: "co-plus-driven",
    title: "批量中断与处理器负载",
    hint: "依次输入每秒字节数、每次服务字节数、每次固定拍数、每字节搬运拍数、主频 MHz，均为 1～1000000。连续稳态平均，允许每秒次数为小数。",
    initial: "200000 20 100 5 10",
    random: () =>
      [
        10000 * (1 + rand(100)),
        1 + rand(50),
        50 + rand(200),
        1 + rand(10),
        1 + rand(50),
      ].join(" "),
    complexity: "固定次数算术运算，O(1)。",
    code: ["n ← R / B", "c ← a + b × B", "U ← n × c / f"],
    run(s) {
      const [r, b, a, t, m] = read(s, Array(5).fill(1e6));
      if (!r || !b || !a || !t || !m) throw Error("每项都须为正数。");
      const n = r / b,
        c = a + t * b,
        ratio = (n * c) / (m * 1e6);
      const diff = BigInt(r) * BigInt(c) - BigInt(m * 1e6) * BigInt(b);
      return [
        {
          line: 0,
          text: "每批触发一次请求。",
          cells: ["请求/秒 ≈ " + n.toPrecision(6)],
        },
        {
          line: 1,
          text: "一次服务包含固定开销和搬运开销。",
          cells: [a + " 拍", t * b + " 拍", "共 " + c + " 拍"],
        },
        {
          line: 2,
          text:
            diff > 0n
              ? "需求超过处理能力，不能长期跟上。"
              : diff === 0n
                ? "恰好占满，没有余量。"
                : "需求在处理能力以内。",
          cells: ["需求 ≈ " + (100 * ratio).toPrecision(6) + "%"],
          vars: { 需求比例: ratio },
        },
      ];
    },
  },
];
