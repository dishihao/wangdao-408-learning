import type { Frame, Lab } from "./model";
const rand = (n: number) => Math.floor(Math.random() * n);
const bit = (n: number, w: number) =>
  ((n + 2 ** w) % 2 ** w).toString(2).padStart(w, "0");
function check(ok: boolean, msg: string) {
  if (!ok) throw Error(msg);
}
function parse(s: string, n: number, max = n) {
  check(s.length <= 1024, "参数过长");
  const t = s.trim().split(/[，,\s]+/);
  check(
    t.length >= n &&
      t.length <= max &&
      t.every((x) => /^-?\d+$/.test(x) && Math.abs(+x) <= 1000000),
    "请按提示输入整数，绝对值不超过一百万",
  );
  return t.map(Number);
}
const f = (
  line: number,
  text: string,
  cells: Frame["cells"],
  vars: Frame["vars"] = {},
  active: number[] = [],
): Frame => ({ line, text, cells, vars, active });
function lab(
  key: string,
  title: string,
  hint: string,
  initial: string,
  random: Lab["random"],
  code: string[],
  run: Lab["run"],
  complexity = "固定参数，时间与辅助空间 O(1)",
): Lab {
  return {
    id: "co-" + key + "-lab",
    lesson: "co-" + key,
    title,
    hint,
    initial,
    random,
    code,
    run,
    complexity,
  };
}
const positive = (a: number[]) =>
  check(
    a.every((x) => x > 0),
    "各项须为正数",
  );
const power = (x: number) => x > 0 && Number.isInteger(Math.log2(x));
export const labs: Lab[] = [
  lab(
    "time",
    "指令混合与执行时间",
    "主频 MHz、甲类条数、每条拍数、乙类条数、每条拍数，均为正整数，用空格分隔",
    "2000 3000 1 1000 3",
    () =>
      [1000 + rand(1000), 1 + rand(100), 1, 1 + rand(100), 1 + rand(5)].join(
        " ",
      ),
    ["cycles = a*x + b*y", "CPI = cycles / (a+b)", "us = cycles / MHz"],
    (s) => {
      const args = parse(s, 5);
      positive(args);
      const [hz, a, x, b, y] = args,
        c = a * x + b * y;
      return [
        f(0, "两类分别计拍，再相加", [a * x, b * y], { 总拍数: c }),
        f(1, "总拍数除以总指令数", [c, a + b], {
          平均CPI: +(c / (a + b)).toFixed(5),
        }),
        f(2, "每微秒的拍数等于 MHz 数值", [c, hz], { 微秒: c / hz }),
      ];
    },
  ),
  lab(
    "base",
    "整数进制转换",
    "原进制、原数、目标进制。进制选 2、8、10、16，非负数最多 32 位二进制",
    "16 2F 2",
    () => [10, rand(65536), [2, 8, 16][rand(3)]].join(" "),
    [
      "v = 0",
      "for d: v = v * base + d",
      "r = v % target",
      "v = floor(v / target)",
      "prepend(r)",
    ],
    (s) => {
      const a = s.trim().toUpperCase().split(/\s+/),
        b = +a[0],
        t = +a[2];
      check(
        a.length === 3 &&
          [b, t].every((x) => [2, 8, 10, 16].includes(x)) &&
          /^[0-9A-F]{1,32}$/.test(a[1]),
        "请输入合法进制和数字，不带前缀",
      );
      let v = 0;
      const out = [
        f(0, "从最高位开始，累计值从零起", [...a[1]], { 十进制: v }),
      ];
      for (const [i, d] of [...a[1]].entries()) {
        const x = parseInt(d, 16);
        check(x < b, "数字超出原进制");
        v = v * b + x;
        check(v <= 0xffffffff, "数值超出 32 位");
        out.push(
          f(1, "已有值乘原进制，再加当前位", [...a[1]], { 十进制: v }, [i]),
        );
      }
      const digits: string[] = [];
      do {
        const r = (v % t).toString(t).toUpperCase();
        out.push(f(2, "取出最低位", [v, t, r], { 余数: r }));
        v = Math.floor(v / t);
        out.push(f(3, "舍去刚取出的低位", [v], { 商: v }));
        digits.unshift(r);
        out.push(
          f(
            4,
            "新位放在已得数字左边",
            [...digits],
            { 结果: digits.join("") },
            [0],
          ),
        );
      } while (v);
      return out;
    },
    "按字长算，n 位分解 O(n)，保存全部帧 O(n²)",
  ),
  lab(
    "code",
    "整数四种编码",
    "位宽 2～16、有符号整数。移码采用半模偏置，零取正零",
    "4 -3",
    () => "8 " + (rand(256) - 128),
    [
      "sign | magnitude",
      "invert magnitude if negative",
      "x mod 2^n",
      "x + 2^(n-1)",
    ],
    (s) => {
      const [w, x] = parse(s, 2),
        m = 2 ** (w - 1);
      check(w >= 2 && w <= 16 && x >= -m && x < m, "位宽或真值超界");
      const raw = x < 0 ? m - x : x,
        inv = x < 0 ? 2 * m - 1 + x : x;
      return [
        f(
          0,
          "原码，符号与绝对值",
          x === -m ? ["无表示"] : [...bit(raw, w)],
          { 真值: x },
          [0],
        ),
        f(1, "反码，负数反转数值位", x === -m ? ["无表示"] : [...bit(inv, w)]),
        f(2, "补码，负数按模数折回", [...bit(x, w)], { 补码: bit(x, w) }),
        f(
          3,
          "移码，翻转补码最高位",
          [...bit(m + x, w)],
          { 移码: bit(m + x, w) },
          [0],
        ),
      ];
    },
    "输出 n 位，时间与空间 O(n)",
  ),
  lab(
    "add",
    "逐位加法与溢出",
    "位宽 2～16、两个可表示的有符号整数",
    "4 7 1",
    () => "8 " + (rand(256) - 128) + " " + (rand(256) - 128),
    [
      "carry = 0",
      "sum = a[i]+b[i]+carry",
      "result[i] = sum%2; carry = sum>>1",
      "OF = exact < min || exact > max",
    ],
    (s) => {
      const [w, a, b] = parse(s, 3),
        m = 2 ** (w - 1);
      check(
        w >= 2 && w <= 16 && [a, b].every((x) => x >= -m && x < m),
        "位宽或操作数超界",
      );
      const A = bit(a, w),
        B = bit(b, w),
        r = Array(w).fill("·"),
        out = [f(0, "按补码逐位相加", [A, B])];
      let c = 0;
      for (let i = w - 1; i >= 0; i--) {
        const z = +A[i] + +B[i] + c;
        out.push(
          f(
            1,
            "从低位向高位计算",
            [...r],
            { 甲: A[i], 乙: B[i], 进位: c, 和: z },
            [i],
          ),
        );
        c = z >> 1;
        r[i] = z % 2;
        out.push(f(2, "本位留余数，进位送左侧", [...r], { 送出: c }, [i]));
      }
      out.push(
        f(3, "比较数学和与可表示范围", r, {
          数学和: a + b,
          补码值: parseInt(r.join(""), 2) - (r[0] ? 2 * m : 0),
          进位: c,
          溢出: +(a + b < -m || a + b >= m),
        }),
      );
      return out;
    },
    "n 位逐位相加 O(n)，保存全部帧 O(n²)",
  ),
  lab(
    "float",
    "单精度位域拆解",
    "输入十进制数，可用科学计数法。先读为双精度，再转单精度",
    "-5.5",
    () => String((rand(10000) - 5000) / 100),
    [
      "x = float32(input)",
      "s = word >> 31",
      "E = (word >> 23) & 255",
      "F = word & 0x7fffff",
      "decode(s,E,F)",
    ],
    (s) => {
      check(
        s.length < 128 &&
          /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s.trim()) &&
          Number.isFinite(+s),
        "需要有限十进制数",
      );
      const d = new DataView(new ArrayBuffer(4));
      d.setFloat32(0, +s);
      const n = d.getUint32(0),
        x = d.getFloat32(0),
        e = (n >>> 23) & 255,
        m = n & 0x7fffff,
        c = [...bit(n, 32)];
      return [
        f(0, "按单精度舍入", c, { 十六进制: n.toString(16).padStart(8, "0") }),
        f(1, "最高位决定符号", c, { 符号: n >>> 31 }, [0]),
        f(
          2,
          "接着读八位阶码",
          c,
          { 阶码: e },
          Array.from({ length: 8 }, (_, i) => i + 1),
        ),
        f(
          3,
          "余下 23 位为小数域",
          c,
          { 小数域整数: m },
          Array.from({ length: 23 }, (_, i) => i + 9),
        ),
        f(
          4,
          e === 255
            ? "单精度溢出到无穷"
            : e === 0
              ? m
                ? "非规格化，指数取 −126，前导为零"
                : "零，保留符号"
              : "规格化，补回隐含的 1",
          [c[0], c.slice(1, 9).join(""), c.slice(9).join("")],
          {
            单精度: Object.is(x, -0) ? "-0" : String(x),
            指数: e === 255 ? "无" : e ? e - 127 : -126,
          },
        ),
      ];
    },
  ),
  lab(
    "chip",
    "字位扩展与片选",
    "目标字数、目标位宽、单片字数、单片位宽、字地址。规格为 2 的幂，最多 128 片，按字编址",
    "16384 16 4096 8 9000",
    () => "16384 16 4096 8 " + rand(16384),
    ["ways = W/w", "groups = D/d", "select = floor(A/d)", "offset = A % d"],
    (s) => {
      const [D, W, d, w, a] = parse(s, 5),
        ways = W / w,
        g = D / d;
      check(
        [D, W, d, w].every(power) &&
          ways >= 1 &&
          g >= 1 &&
          ways * g <= 128 &&
          a >= 0 &&
          a < D,
        "规格或地址越界",
      );
      const group = Math.floor(a / d);
      return [
        f(
          0,
          "同组并联，分担数据位",
          Array.from(
            { length: ways },
            (_, i) => i * w + "～" + ((i + 1) * w - 1),
          ),
          { 每组片数: ways },
        ),
        f(
          1,
          "增加组数以覆盖全部字地址",
          Array.from({ length: g }, (_, i) => "组" + i),
          { 组数: g, 总片数: g * ways },
        ),
        f(
          2,
          "高位译码选中一组",
          Array.from({ length: g }, (_, i) => "组" + i),
          { 组号: group },
          [group],
        ),
        f(3, "选中组内各片共用低位字地址", [group, a % d], {
          片内地址: a % d,
          片内地址位: Math.log2(d),
        }),
      ];
    },
    "列出分组和位段，时间与空间 O(组数＋路数)",
  ),
  lab(
    "cache",
    "Cache 映射与替换",
    "行数、块字节数、路数、策略（0 为 LRU，1 为 FIFO）、查询 ns、额外缺失开销 ns，之后为字节地址。前三项为 2 的幂，最多 32 行。一路为直接映射，路数等于行数为全相联",
    "4 4 2 0 1 50 0 8 3 16",
    () =>
      [
        4,
        4,
        [1, 2, 4][rand(3)],
        rand(2),
        1,
        50,
        ...Array.from({ length: 10 }, () => rand(32)),
      ].join(" "),
    [
      "block = floor(A/B)",
      "group = block % S",
      "hit = find(group,tag)",
      "if miss: evict oldest if full; append",
      "if hit && LRU: move to end",
      "AMAT = lookup + missRate * penalty",
    ],
    (s) => {
      const [n, b, w, p, t, c, ...seq] = parse(s, 7, 70),
        S = n / w;
      check(
        [n, b, w].every(power) &&
          n <= 32 &&
          w <= n &&
          [0, 1].includes(p) &&
          t > 0 &&
          c >= 0 &&
          seq.every((x) => x >= 0),
        "请检查规格、策略、时间与非负地址",
      );
      const sets = Array.from({ length: S }, (): number[] => []);
      const out: Frame[] = [];
      let hits = 0;
      for (const [i, a] of seq.entries()) {
        const block = Math.floor(a / b),
          g = block % S,
          tag = Math.floor(block / S),
          set = sets[g],
          k = set.indexOf(block);
        const snapshot = () =>
          sets.map((l, j) => j + "组：" + (l.join("→") || "空"));
        out.push(
          f(0, "按字节地址定位主存块", [a, block, a % b], {
            地址: a,
            块号: block,
            偏移: a % b,
          }),
          f(
            1,
            "各组从左到右显示旧到新的块号",
            snapshot(),
            { 组号: g, 标记: tag },
            [g],
          ),
          f(
            2,
            k < 0 ? "组内无匹配" : "找到有效块",
            snapshot(),
            { 块号: block, 组号: g },
            [g],
          ),
        );
        if (k < 0) {
          const old = set.length === w ? set.shift() : undefined;
          set.push(block);
          out.push(
            f(
              3,
              old === undefined ? "填充空行" : "淘汰块 " + old,
              snapshot(),
              { 调入: block },
              [g],
            ),
          );
        } else {
          hits++;
          if (!p) {
            set.splice(k, 1);
            set.push(block);
          }
          out.push(
            f(
              4,
              p ? "FIFO 命中不换序" : "LRU 刷新访问顺序",
              snapshot(),
              { 命中: hits },
              [g],
            ),
          );
        }
        out.push(
          f(5, "所有读均支付查询成本，缺失另加开销", snapshot(), {
            命中: hits,
            访问: i + 1,
            命中率: ((100 * hits) / (i + 1)).toFixed(2) + "%",
            平均ns: +(t + (c * (i + 1 - hits)) / (i + 1)).toFixed(4),
          }),
        );
      }
      return out;
    },
    "每次查找 O(路数)，保存快照另需 O(访问次数×行数)",
  ),
  lab(
    "addr",
    "相对寻址",
    "当前字节地址、指令字节数、有符号位移、位移单位字节数。以顺序下一条为基准",
    "100 4 -3 4",
    () => "512 4 " + (rand(65) - 32) + " 4",
    ["base = PC + length", "offset = d * unit", "EA = base + offset"],
    (s) => {
      const [pc, len, d, u] = parse(s, 4),
        b = pc + len,
        off = d * u;
      check(
        pc >= 0 && len > 0 && u > 0 && b + off >= 0,
        "地址须非负，长度与单位须为正",
      );
      return [
        f(0, "计算顺序下一条地址", [pc, len, b], { 基准: b }),
        f(1, "换算成字节位移", [d, u, off], { 位移: off }),
        f(2, "在基准上加字节位移", [b, off, b + off], { 目标: b + off }, [2]),
      ];
    },
  ),
  lab(
    "pipe",
    "流水线逐拍推进",
    "段数 2～12、指令数 1～40、周期 ns、首条发射后暂停发射拍数 0～20。空泡随流水向后推进",
    "5 8 2 2",
    () => [2 + rand(6), 2 + rand(10), 1 + rand(4), rand(4)].join(" "),
    [
      "shift stages; retire last",
      "issue or inject bubble",
      "finish = cycles * period",
    ],
    (s) => {
      const [k, n, t, z] = parse(s, 4);
      check(
        k >= 2 && k <= 12 && n >= 1 && n <= 40 && t > 0 && z >= 0 && z <= 20,
        "流水线参数越界",
      );
      const r = Array<string>(k).fill("·"),
        out: Frame[] = [];
      let issued = 0,
        cycle = 0;
      while (r[k - 1] !== "指令" + n) {
        cycle++;
        r.pop();
        r.unshift("·");
        out.push(
          f(0, "各段向右推进，最右格表示本拍末完成的指令", [...r], {
            拍: cycle,
          }),
        );
        if (issued < n) {
          const gap = cycle > 1 && cycle <= z + 1;
          if (!gap) r[0] = "指令" + ++issued;
          out.push(
            f(
              1,
              gap ? "暂停发射，留下空泡" : "左端发射下一条",
              [...r],
              { 拍: cycle, 已发射: issued },
              [0],
            ),
          );
        }
      }
      out.push(
        f(2, "最后一条通过末段", r, {
          周期数: cycle,
          总ns: cycle * t,
          每秒百万条: +((1000 * n) / (cycle * t)).toFixed(3),
        }),
      );
      return out;
    },
    "k 段、T 拍，保存逐拍快照时间与空间 O(kT)",
  ),
  lab(
    "bus",
    "总线有效带宽",
    "数据线位宽、时钟 MHz、每拍次数、利用率百分数（整数）",
    "64 100 2 75",
    () =>
      [8 * 2 ** rand(5), 1 + rand(200), 1 + rand(2), 1 + rand(100)].join(" "),
    [
      "bytes = width / 8",
      "peak = bytes * MHz * rate",
      "effective = peak * percent / 100",
    ],
    (s) => {
      const args = parse(s, 4);
      positive(args);
      const [w, h, r, u] = args;
      check(
        u <= 100 && w % 8 === 0 && r <= 16,
        "利用率不超过 100，位宽为 8 的倍数，每拍不超过 16 次",
      );
      const peak = (w / 8) * h * r;
      return [
        f(0, "把位换成字节", [w, w / 8], { 每次字节: w / 8 }),
        f(1, "满载峰值，采用十进制 MB", [w / 8, h * r], { 峰值MB每秒: peak }),
        f(2, "扣除无效时间", [peak, u + "%"], { 有效MB每秒: (peak * u) / 100 }),
      ];
    },
  ),
  lab(
    "dma",
    "DMA 连续输入",
    "起始字节地址、每次字节数、次数 1～32。假定设备持续就绪且每次总线申请成功",
    "128 4 3",
    () => [rand(64) * 4, 4, 1 + rand(10)].join(" "),
    [
      "CPU: set address and count",
      "DMA: request bus",
      "write; address += width; count--",
      "notify CPU",
    ],
    (s) => {
      const [a, w, n] = parse(s, 3);
      check(
        a >= 0 && w > 0 && n >= 1 && n <= 32,
        "起点非负、宽度为正，次数 1～32",
      );
      const r = Array<string>(n).fill("空"),
        out = [f(0, "CPU 配置连续写入任务", [...r], { 地址: a, 剩余: n })];
      for (let i = 0; i < n; i++) {
        const addr = a + i * w;
        out.push(
          f(
            1,
            "设备就绪，控制器获得总线",
            [...r],
            { 地址: addr, 剩余: n - i },
            [i],
          ),
        );
        r[i] = addr + "～" + (addr + w - 1);
        out.push(
          f(
            2,
            "写入这一段字节并更新计数",
            [...r],
            { 下一地址: addr + w, 剩余: n - i - 1 },
            [i],
          ),
        );
      }
      out.push(
        f(3, "传送完成，发出完成中断", r, {
          字节数: w * n,
          下一地址: a + n * w,
        }),
      );
      return out;
    },
    "n 次传送 O(n)，保存全部帧 O(n²)",
  ),
];
