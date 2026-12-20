import type { Lab, Frame } from "./model";
function fields(raw: string) {
  const a = raw.trim().split(/\s+/);
  if (a.length > 20 || !a.every((x) => /^\d{1,6}$/.test(x)))
    throw Error("请输入以空格分隔的非负整数，最多 20 个，每个最多 6 位。");
  return a.map(Number);
}
const pick = (n: number) => Math.floor(Math.random() * n);
export const linear: Lab = {
  id: "ds-linear-access",
  lesson: "ds-basic-linear",
  title: "按位序找前驱和后继",
  hint: "第一个数为位序（从 1 开始），后面是表中元素。可以重复，按位置区分。",
  initial: "3 8 3 8 7",
  random: () => [1 + pick(5), 3, 6, 3, 9, 2].join(" "),
  code: [
    "i = position - 1",
    "if i > 0: read A[i-1]",
    "if i+1 < n: read A[i+1]",
  ],
  complexity: "已知数组和合法位序时，直接定位的时间与额外空间均为 O(1)。",
  run(raw) {
    const [pos, ...a] = fields(raw);
    const i = pos - 1;
    if (i < 0 || i >= a.length) throw Error("位序须在 1 和表长之间。");
    return [
      {
        line: 0,
        text: "第 " + pos + " 个元素的下标是 " + i + "，值为 " + a[i],
        cells: a,
        active: [i],
      },
      {
        line: 1,
        text: i ? "直接前驱是 " + a[i - 1] : "首元素没有前驱。",
        cells: a,
        active: i ? [i - 1] : [],
      },
      {
        line: 2,
        text: i + 1 < a.length ? "直接后继是 " + a[i + 1] : "尾元素没有后继。",
        cells: a,
        active: i + 1 < a.length ? [i + 1] : [],
      },
    ];
  },
};
const path: Lab = {
  id: "os-path",
  lesson: "os-dir",
  title: "逐级解析路径",
  hint: "当前绝对目录、待解析路径用空格隔开。假定各目录都存在且可访问，无符号链接或挂载点。每段仅限字母、汉字、数字和 . _ - 。",
  initial: "/study/os/notes .././../ds/tree",
  random: () => "/home/a/notes " + "../".repeat(pick(5)) + "book",
  code: [
    "从根或当前目录出发",
    "遇到 . 则停留",
    "遇到 .. 则向上（根处停留）",
    "否则进入下一层",
  ],
  complexity: "按字符扫描 O(n)，路径栈空间 O(n)，不计回放和真实目录查询。",
  run(raw) {
    const parts = raw.trim().split(/\s+/);
    if (
      parts.length !== 2 ||
      !parts[0].startsWith("/") ||
      raw.length > 160 ||
      parts.some((x) => !/^[\u4e00-\u9fff\w./-]+$/.test(x)) ||
      parts[0].split("/").some((x) => x === "." || x === "..")
    )
      throw Error("请提供规范的绝对起点和目标路径。");
    const stack = parts[1].startsWith("/")
        ? []
        : parts[0].split("/").filter(Boolean),
      out: Frame[] = [];
    function push(line: number, text: string) {
      out.push({
        line,
        text,
        cells: ["/", ...stack],
        active: [stack.length],
        vars: { 路径: "/" + stack.join("/") },
      });
    }
    push(0, "确定起点。");
    for (const x of parts[1].split("/").filter(Boolean)) {
      if (x === ".") push(1, "保持当前位置。");
      else if (x === "..") {
        const parent = stack.pop();
        push(2, parent ? "离开 " + parent : "已到根目录。");
      } else {
        stack.push(x);
        push(3, "查找并进入 " + x);
      }
    }
    return out;
  },
};
const index: Lab = {
  id: "os-file-index",
  lesson: "os-index",
  title: "单级索引容量与定位",
  hint: "依次输入块长、块号长度、想读取的字节偏移，单位均为字节，从零开始。索引块与数据块等长，忽略其他开销。",
  initial: "1024 4 2050",
  random: () => [512 * 2 ** pick(4), 2 ** (1 + pick(3)), pick(50000)].join(" "),
  code: [
    "N = floor(B / p)",
    "capacity = N * B",
    "block = floor(offset / B)",
    "within = offset % B",
  ],
  complexity: "单级索引的地址计算用常数次算术操作。",
  run(raw) {
    const a = fields(raw),
      [b, p, x] = a;
    if (a.length !== 3 || !p || b < p)
      throw Error("需三个参数，块长不得小于块号长度，且两者均为正。");
    const n = Math.floor(b / p),
      max = n * b,
      k = Math.floor(x / b);
    const out: Frame[] = [
      {
        line: 0,
        text: "一个索引块可装下 " + n + " 个完整块号。",
        cells: [b + " B", p + " B", n + " 项"],
      },
      {
        line: 1,
        text: "索引块本身不存正文。容量上限是 " + n + " × " + b + " 字节。",
        cells: [max + " B"],
        vars: { 容量: max },
      },
    ];
    if (x >= max)
      out.push({
        line: 2,
        text: "偏移超出单级索引容量。",
        cells: [x, "≥", max],
      });
    else
      out.push(
        {
          line: 2,
          text: "读取从零开始的第 " + k + " 号表项以取得物理块号。",
          cells: ["表项 " + k, "索引块内偏移 " + k * p],
        },
        {
          line: 3,
          text: "从对应数据块起点再前进 " + (x % b) + " 字节。",
          cells: [k + " 号逻辑块", (x % b) + " B"],
        },
      );
    return out;
  },
};
const syscall: Lab = {
  id: "os-trap",
  lesson: "os-call",
  title: "一次读取请求的模式切换",
  hint: "输入三个 0 或 1，分别代表描述符有效、有读取权限、数据已就绪。简化阻塞式读取，假定未就绪时设备稍后完成。",
  initial: "1 1 0",
  random: () => [pick(2), pick(2), pick(2)].join(" "),
  code: [
    "用户程序发起 read",
    "陷入内核，检查参数与权限",
    "阻塞，调度其他任务",
    "设备完成，唤醒并等待调度",
    "复制数据或给出错误",
    "返回用户态",
  ],
  complexity: "事件顺序模型。省略具体处理器的现场保存和设备服务时间。",
  run(raw) {
    const a = fields(raw);
    if (a.length !== 3 || a.some((x) => x > 1))
      throw Error("三个参数都只能是 0 或 1。");
    const out: Frame[] = [];
    function event(line: number, text: string, mode: string, state = "运行") {
      out.push({ line, text, cells: [mode, state], active: [0] });
    }
    event(0, "准备参数，执行系统调用指令。", "用户态");
    event(1, "切入内核执行。此时还没有切换进程。", "内核态");
    if (a[0] && a[1] && !a[2]) {
      event(2, "数据未到，当前进程让出 CPU。", "暂停在内核", "阻塞");
      event(3, "设备完成后进入就绪队列，尚未运行。", "暂停在内核", "就绪");
    }
    event(
      4,
      !a[0]
        ? "描述符无效。"
        : !a[1]
          ? "没有读权限。"
          : "当前进程正在运行，复制数据。",
      "内核态",
    );
    event(
      5,
      a[0] && a[1] ? "返回已读字节数。" : "向调用者报告错误。",
      "用户态",
    );
    return out;
  },
};
export const osLabs = [path, index, syscall];
