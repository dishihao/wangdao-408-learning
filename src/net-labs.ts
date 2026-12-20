import type { Frame, Lab } from "./model";
const rand = (max: number) => Math.floor(Math.random() * max);
const pick = (...xs: string[]) => xs[rand(xs.length)];
function check(
  ok: boolean,
  msg = "请按提示输入指定范围内的整数，参数用空格分开。",
) {
  if (!ok) throw new Error(msg);
}
function nums(s: string, ...ranges: number[][]) {
  const a = s.trim().split(/\s+/);
  check(
    a.length === ranges.length &&
      ranges.every(
        ([min, max], i) => /^\d+$/.test(a[i]) && +a[i] >= min && +a[i] <= max,
      ),
  );
  return a.map(Number);
}
function f(
  line: number,
  text: string,
  cells: Frame["cells"],
  vars: Frame["vars"] = {},
  active: number[] = [],
): Frame {
  return { line, text, cells, vars, active };
}
function lab(
  key: string,
  unit: string,
  title: string,
  hint: string,
  initial: string,
  random: Lab["random"],
  code: string[],
  run: Lab["run"],
  complexity = "时间 O(1)，额外空间 O(1)",
): Lab {
  return {
    id: "net-lab-" + key,
    lesson: "net-" + unit,
    title,
    hint,
    initial,
    random,
    code,
    complexity,
    run(s) {
      check(s.length <= 512, "输入过长");
      return run(s.trim());
    },
  };
}
function ipv4(s: string) {
  const a = s.split(".");
  check(
    a.length === 4 && a.every((v) => /^(0|[1-9]\d{0,2})$/.test(v) && +v < 256),
    "请输入不带多余前导零的点分十进制 IPv4 地址。",
  );
  return a.reduce((x, n) => x * 256 + Number(n), 0);
}
function dotted(n: number) {
  return [24, 16, 8, 0].map((k) => Math.floor(n / 2 ** k) % 256).join(".");
}
function parseBlock(s: string) {
  const parts = s.split("/");
  check(
    parts.length === 2 && /^\d{1,2}$/.test(parts[1]) && +parts[1] <= 32,
    "请用 IPv4/前缀长度 格式，前缀长 0 到 32。",
  );
  const p = +parts[1],
    size = 2 ** (32 - p),
    a = ipv4(parts[0]),
    start = Math.floor(a / size) * size;
  return { p, size, a, start, end: start + size - 1 };
}
const subnet = lab(
  "subnet",
  "ip",
  "IPv4 地址块边界",
  "输入 IPv4/前缀长度，普通子网按传统广播规则计算，特殊用途地址需另行判断。",
  "192.0.2.145/26",
  () => `10.1.${rand(256)}.${rand(256)}/${rand(33)}`,
  [
    "B = 2^(32-p)",
    "N = A - A % B",
    "end = N + B - 1",
    "按前缀类型判断端点用途",
  ],
  (s) => {
    const { p, size, start, end } = parseBlock(s);
    const prefix = [dotted(start), dotted(end)];
    return [
      f(0, "左边是前缀位数，右边是可变位数。", [p, 32 - p], {
        地址数: size,
        掩码: dotted(2 ** 32 - size),
      }),
      f(1, "清空主机位，得到块首。", [s, dotted(start)], {}, [1]),
      f(2, "块尾等于下一个地址块的起点减一。", prefix, {}, [1]),
      f(
        3,
        p === 32
          ? "仅标识一个地址。"
          : p === 31
            ? "按点对点链路解释，两个端点都可用。"
            : "去掉网络地址与广播地址，得到理论主机范围。",
        p === 32
          ? [dotted(start)]
          : p === 31
            ? prefix
            : [dotted(start + 1), dotted(end - 1)],
        { 地址数: p >= 31 ? size : size - 2 },
      ),
    ];
  },
);
const route = lab(
  "route",
  "route",
  "路由表逐项匹配",
  "目的 IPv4 后跟 1 至 10 项网络前缀，空格分隔。表项需对齐网络边界，前缀不可重复。",
  "10.1.12.3 0.0.0.0/0 10.0.0.0/8 10.1.0.0/16 10.1.128.0/17",
  () => `10.${rand(3)}.${rand(256)}.1 10.0.0.0/8 10.1.0.0/16 10.1.128.0/17`,
  ["best = 空", "检查目的地址在块内？", "若命中且更长则更新", "返回最佳表项"],
  (s) => {
    const [dest, ...items] = s.split(/\s+/),
      n = ipv4(dest);
    check(items.length > 0 && items.length <= 10, "请给出 1 至 10 项。");
    const seen = new Set<string>();
    let best = -1,
      len = -1;
    const frames = [f(0, "初始化，尚无匹配项。", items, { 目的地址: dest })];
    items.forEach((it, i) => {
      const { a, p, start, end } = parseBlock(it);
      const key = a + "/" + p;
      check(
        a === start && !seen.has(key),
        "请使用不同的网络前缀，主机位需清零。",
      );
      seen.add(key);
      const hit = start <= n && n <= end;
      frames.push(
        f(
          1,
          hit ? "落入本项范围。" : "不在本项范围内。",
          items,
          { 块首: dotted(start), 块尾: dotted(end) },
          [i],
        ),
      );
      if (hit && p > len) {
        best = i;
        len = p;
        frames.push(f(2, "更新最长匹配。", items, { 前缀长度: len }, [i]));
      }
    });
    return [
      ...frames,
      f(
        3,
        best < 0 ? "没有路由可用。" : "选择高亮表项转发。",
        items,
        { 选中: items[best] ?? "无" },
        best < 0 ? [] : [best],
      ),
    ];
  },
  "n 为表项数，线性扫描时间 O(n)，去重空间 O(n)",
);
const crc = lab(
  "crc",
  "crc",
  "CRC 模二长除法",
  "数据和生成串用空格隔开，数据 1 至 32 位，生成串 2 至 12 位且首尾为 1。末尾可加一个从左数的翻转位次，从 1 开始。",
  "1011 1101 3",
  () => `${(rand(255) + 1).toString(2)} ${pick("1011", "1101", "10011")}`,
  [
    "数据后补 r 个零",
    "若首位为 1，对齐异或",
    "原数据拼接 r 位余数",
    "按指定位置翻转一位",
    "接收方对完整码字再除",
    "检查余数是否全零",
  ],
  (s) => {
    const [data, g, err, ...extra] = s.split(/\s+/);
    check(
      !extra.length &&
        /^[01]{1,32}$/.test(data) &&
        /^1[01]{0,10}1$/.test(g ?? ""),
      "请检查二进制串、生成串长度及其首尾。",
    );
    const r = g.length - 1,
      a = [...(data + "0".repeat(r))].map(Number);
    const frames = [f(0, "为检查位预留空间。", [...a], { 生成串: g, 阶数: r })];
    function divide(x: number[], line: number) {
      for (let i = 0; i < data.length; i++) {
        const bit = x[i];
        if (bit) for (let j = 0; j < g.length; j++) x[i + j] ^= +g[j];
        frames.push(
          f(
            line,
            bit ? "已将高亮部分与生成串异或。" : "首位为零，向右移动。",
            [...x],
            { 生成串: g, 起始位: i + 1 },
            Array.from(g, (_, j) => i + j),
          ),
        );
      }
      return x.slice(-r).join("");
    }
    const rem = divide(a, 1),
      word = data + rem,
      b = [...word].map(Number);
    frames.push(
      f(2, "保留原数据，尾部填入余数。", [...b], { 发送串: word, 余数: rem }),
    );
    if (err) {
      const [k] = nums(err, [1, b.length]);
      b[k - 1] ^= 1;
      frames.push(f(3, "模拟单比特传输错误。", [...b], {}, [k - 1]));
    }
    const result = divide(b, 4);
    frames.push(
      f(
        5,
        result.includes("1") ? "非零，检出错误。" : "没有检出错误。",
        [...result],
        { 接收余数: result, 发送串: word },
      ),
    );
    return frames;
  },
  "数据 n 位，生成串 m 位，计算时间 O(nm)，工作空间 O(n+m)，不计回放快照",
);
function arq(mode: "GBN" | "SR" | "停止等待") {
  const stop = mode === "停止等待",
    sr = mode === "SR";
  return lab(
    mode === "停止等待" ? "stop" : mode.toLowerCase(),
    "arq",
    mode + " 丢帧重传",
    stop
      ? "输入 0 或 1，1 表示唯一一帧首次发送丢失。"
      : "一次发送一窗口，输入窗口大小 1 至 12 和首次丢失的帧号（从 0 开始，填窗口大小表示不丢）。确认及时且不丢，不发新帧。",
    stop ? "1" : "5 1",
    () => {
      const w = 2 + rand(9);
      return stop ? String(rand(2)) : w + " " + rand(w + 1);
    },
    ["发送本轮帧", "判断是否丢失", "按接收窗口处理", "超时后重传", "按序交付"],
    (s) => {
      const [w, loss] = stop
        ? [1, ...nums(s, [0, 1]).map((x) => 1 - x)]
        : nums(s, [1, 12], [0, 12]);
      check(loss <= w, "丢帧编号不能大于窗口大小。");
      const state = Array.from({ length: w }, (_, i) => i + " 待发");
      let next = 0,
        retries = 0;
      const frames = [
        f(0, "从第 0 号帧开始，窗口暂不补入新数据。", [...state]),
      ];
      for (let i = 0; i < w; i++) {
        const drop = i === loss,
          ordered = i === next;
        state[i] =
          i + (drop ? " 丢失" : ordered ? " 交付" : sr ? " 缓存" : " 丢弃");
        if (ordered) next++;
        frames.push(
          f(
            drop ? 1 : 2,
            drop
              ? "未收到该帧。"
              : ordered
                ? "按序收到，回复确认。"
                : sr
                  ? "单独确认，但先不交付。"
                  : "只接收下一期待帧，丢弃失序帧。",
            [...state],
            { 下一期待: next },
            [i],
          ),
        );
      }
      for (let i = loss; i < w; i++) {
        retries++;
        state[i] = i + " 交付";
        next++;
        frames.push(
          f(3, "重传成功，交付当前帧。", [...state], { 重传次数: retries }, [
            i,
          ]),
        );
        if (sr) {
          for (let j = i + 1; j < w; j++) {
            state[j] = j + " 交付";
            next++;
          }
          break;
        }
      }
      return [
        ...frames,
        f(4, sr ? "如有连续缓存帧，一并交付。" : "本轮全部交付。", state, {
          重传次数: retries,
          已交付: next,
        }),
      ];
    },
    "窗口宽度 w，处理时间和状态空间 O(w)，不计快照",
  );
}
const tcp = lab(
  "tcp",
  "tcp",
  "TCP 握手、传输与挥手",
  "客户端初始序号、服务端初始序号（均为 32 位无符号整数）、客户端数据字节数 0 至 1000。无丢包，服务端不发数据。",
  "100 900 30",
  () => [rand(5000), rand(5000), rand(1001)].join(" "),
  [
    "客户端 SYN",
    "服务端 SYN + ACK",
    "客户端 ACK",
    "可选的数据与确认",
    "客户端 FIN + ACK",
    "服务端 ACK",
    "服务端 FIN + ACK",
    "客户端 ACK",
  ],
  (s) => {
    const [a, b, n] = nums(s, [0, 4294967295], [0, 4294967295], [0, 1000]),
      inc = (x: number) => (x + 1) % 2 ** 32;
    const x = inc(a),
      y = inc(b),
      z = (x + n) % 2 ** 32;
    function msg(
      i: number,
      client: boolean,
      flag: string,
      seq: number,
      ack: number | string,
      t: string,
    ) {
      return f(
        i,
        t,
        ["客户端", client ? "→" : "←", flag, client ? "→" : "←", "服务端"],
        { 序号: seq, 确认号: ack },
        [client ? 0 : 4, 2],
      );
    }
    return [
      msg(0, true, "SYN", a, "无效", "提出连接，SYN 占一个序号。"),
      msg(1, false, "SYN ACK", b, x, "确认对方的 SYN，同时同步自己的序号。"),
      msg(2, true, "ACK", x, y, "握手完成，纯 ACK 不占序号。"),
      ...(n
        ? [
            msg(3, true, "ACK + 数据", x, y, "发送 " + n + " 字节。"),
            msg(3, false, "ACK", y, z, "连续收到全部数据。"),
          ]
        : []),
      msg(4, true, "FIN ACK", z, y, "客户端请求关闭发送方向。"),
      msg(5, false, "ACK", y, inc(z), "确认 FIN，连接处于半关闭状态。"),
      msg(6, false, "FIN ACK", y, inc(z), "服务端也结束发送。"),
      msg(
        7,
        true,
        "ACK",
        inc(z),
        inc(y),
        "客户端发完最后确认，进入 TIME_WAIT。",
      ),
    ];
  },
);
export const labs: Lab[] = [
  lab(
    "delay",
    "delay",
    "一包数据何时收全",
    "包长（字节）、速率（Mbit/s）、距离（km），各 1 至 100000。传播速度为每秒 2 亿米。",
    "1500 12 200",
    () => [100 + rand(1400), 1 + rand(50), 1 + rand(500)].join(" "),
    ["发送 = 8L / (1000R)", "传播 = d / 200", "收全时刻 = 发送 + 传播"],
    (s) => {
      const [l, r, d] = nums(s, [1, 100000], [1, 100000], [1, 100000]),
        a = (l * 8) / (r * 1000),
        b = d / 200;
      const ms = (x: number) => +x.toFixed(7);
      return [
        f(
          0,
          "先算最后一位何时离开发送端。",
          ["发送端", l * 8 + " 位", "接收端"],
          { 发送毫秒: ms(a) },
          [0],
        ),
        f(
          1,
          "每毫秒走 200 千米。",
          ["发送端", d + " km", "接收端"],
          { 传播毫秒: ms(b) },
          [1],
        ),
        f(
          2,
          "尾比特也到达。",
          [ms(a), "+", ms(b), "=", ms(a + b)],
          { 总毫秒: ms(a + b) },
          [4],
        ),
      ];
    },
  ),
  lab(
    "layers",
    "layers",
    "封装与解封装",
    "单段应用数据 1 至 1460 字节。TCP、IPv4 无选项，无标签以太网。",
    "2",
    () => String(1 + rand(1460)),
    [
      "加入 TCP 首部",
      "加入 IPv4 首部",
      "加链路首尾与填充",
      "取出 IP 数据报",
      "取出 TCP 段",
      "交付应用数据",
    ],
    (s) => {
      const [n] = nums(s, [1, 1460]),
        app = "载荷 " + n,
        t = ["TCP 20", app],
        ip = ["IP 20", ...t],
        pad = Math.max(0, 6 - n);
      const frame = ["MAC 14", ...ip, ...(pad ? ["填充 " + pad] : []), "FCS 4"];
      return [
        f(0, "传输层封装。", t, { 字节: n + 20 }, [0]),
        f(1, "网际层封装。", ip, { 字节: n + 40 }, [0]),
        f(2, "链路层封装。", frame, { 字节: n + 58 + pad }, [
          0,
          frame.length - 1,
        ]),
        f(3, "收帧，按 IP 长度忽略可能的填充。", ip, { 字节: n + 40 }),
        f(4, "向传输层交付。", t, { 字节: n + 20 }),
        f(5, "恢复应用载荷。", [app], { 字节: n }),
      ];
    },
  ),
  lab(
    "channel",
    "channel",
    "信道速率双重上限",
    "带宽 Hz（1 至 1000000）、码元种类（2 至 256 中的 2 的幂）、线性信噪比（0 至 1000000）。",
    "3000 4 7",
    () => [100 * (1 + rand(60)), 2 ** (1 + rand(8)), rand(1000)].join(" "),
    ["k = log₂ V", "R = 2Wk", "C = W log₂(1 + S/N)", "取较小上界"],
    (s) => {
      const [w, v, snr] = nums(s, [1, 1000000], [2, 256], [0, 1000000]),
        k = Math.log2(v);
      check(Number.isInteger(k), "种类数应为 2 的整数次幂。");
      const r = 2 * w * k,
        c = +(w * Math.log2(1 + snr)).toFixed(3);
      return [
        f(0, "每个等可能码元的位数。", [v, "→", k]),
        f(1, "理想低通，单位为 bit/s。", [2 * w, "×", k, "=", r]),
        f(2, "噪声约束，单位为 bit/s。", [
          w,
          "×",
          "log₂(" + (snr + 1) + ")",
          "=",
          c,
        ]),
        f(
          3,
          "保留较小的上限，不保证达到。",
          [r, c],
          { 每秒比特: Math.min(r, c) },
          r === c ? [0, 1] : r < c ? [0] : [1],
        ),
      ];
    },
  ),
  crc,
  arq("停止等待"),
  arq("GBN"),
  arq("SR"),
  subnet,
  route,
  tcp,
  lab(
    "flow",
    "flow",
    "TCP 新数据发送额度",
    "接收窗口、拥塞窗口、在途数据量，单位字节，均为 0 至 1000000。",
    "9000 7200 4800",
    () => [rand(20), rand(20), rand(15)].map((x) => x * 1000).join(" "),
    ["取两个窗口较小值", "减去已发未确认量", "结果下限为 0"],
    (s) => {
      const [a, b, c] = nums(s, [0, 1000000], [0, 1000000], [0, 1000000]),
        limit = Math.min(a, b);
      return [
        f(
          0,
          "比较两个窗口。",
          ["接收 " + a, "拥塞 " + b],
          { 上限: limit },
          a === b ? [0, 1] : a < b ? [0] : [1],
        ),
        f(1, "扣除在途数据。", [limit, "−", c, "=", limit - c]),
        f(2, "只考虑普通新数据发送。", [Math.max(0, limit - c)], {
          可新发: Math.max(0, limit - c),
        }),
      ];
    },
  ),
  lab(
    "dns",
    "dns",
    "DNS 查询路径",
    "本地、根、顶级域、权威服务器的往返毫秒数（各 1 至 1000），最后填 1 表示解析器命中缓存，0 表示全冷。模拟 www.example.com，无额外委派。",
    "2 15 20 25 0",
    () =>
      [1 + rand(10), 1 + rand(50), 1 + rand(50), 1 + rand(50), rand(2)].join(
        " ",
      ),
    [
      "主机请求递归解析",
      "未命中则询问根",
      "询问 com 服务器",
      "向权威服务器取 A 记录",
      "答复主机",
    ],
    (s) => {
      const [l, r, t, a, hit] = nums(
          s,
          [1, 1000],
          [1, 1000],
          [1, 1000],
          [1, 1000],
          [0, 1],
        ),
        cells = ["主机", "解析器", "根", "com", "权威"];
      return [
        f(0, "请求 www.example.com 的 IPv4 地址。", cells, {}, [0, 1]),
        ...(hit
          ? []
          : [
              f(1, "得到 com 服务器线索。", cells, { 外部累计毫秒: r }, [1, 2]),
              f(
                2,
                "得到 example.com 权威服务器线索。",
                cells,
                { 外部累计毫秒: r + t },
                [1, 3],
              ),
              f(3, "取得 A 记录。", cells, { 外部累计毫秒: r + t + a }, [1, 4]),
            ]),
        f(
          4,
          hit ? "解析器直接使用有效缓存。" : "计入主机与解析器间的一次往返。",
          cells,
          { 总毫秒: l + (hit ? 0 : r + t + a) },
          [1, 0],
        ),
      ];
    },
  ),
  lab(
    "http",
    "http",
    "HTTP/1.1 串行取回资源",
    "对象总数 1 至 20，RTT 为 1 至 1000 毫秒，末位 1 表示复用连接，0 表示每次重建。假定均返回 200，忽略对象传输、处理和 DNS 耗时。",
    "4 40 1",
    () => [1 + rand(8), 1 + rand(100), rand(2)].join(" "),
    ["需要时建立 TCP 连接", "发送 GET 并接收响应", "累计往返耗时"],
    (s) => {
      const [n, r, keep] = nums(s, [1, 20], [1, 1000], [0, 1]),
        frames: Frame[] = [];
      let time = 0;
      for (let i = 1; i <= n; i++) {
        if (i === 1 || !keep) {
          time += r;
          frames.push(
            f(0, "建连用一次往返。", ["浏览器", "握手", "服务器"], {
              累计毫秒: time,
            }),
          );
        }
        time += r;
        frames.push(
          f(
            1,
            "请求和响应再用一次往返。",
            ["GET /" + (i === 1 ? "" : "img" + i), "→", "←", "200 OK"],
            { 对象: i, 累计毫秒: time },
          ),
        );
      }
      return [
        ...frames,
        f(2, "全部对象已取回。", [keep ? 1 : n, "次握手", n, "次请求"], {
          总毫秒: time,
        }),
      ];
    },
    "n 为对象数，时间与回放空间 O(n)",
  ),
];

labs.push(
  lab(
    "aggregate",
    "aggregate",
    "CIDR 双块聚合",
    "输入两个不重叠、主机位清零的 IPv4 前缀。检查最小覆盖块是否额外覆盖其他地址。",
    "192.0.2.0/25 192.0.2.128/25",
    () => `10.0.${2 * rand(16)}.0/24 10.0.${2 * rand(16) + 1}.0/24`,
    ["按块首从小到大排序", "缩短前缀直到同时覆盖两端", "覆盖总数减去原地址数"],
    (s) => {
      const parts = s.split(/\s+/);
      check(parts.length === 2, "请输入两个前缀。");
      const [a, b] = parts.map(parseBlock).sort((x, y) => x.start - y.start);
      check(
        a.a === a.start && b.a === b.start && a.end < b.start,
        "输入块不能重叠且主机位必须清零。",
      );
      const frames = [
        f(0, "最小覆盖块必须包括这两个端点。", [
          dotted(a.start),
          dotted(b.end),
        ]),
      ];
      let size = 1,
        p = 32;
      while (Math.floor(a.start / size) !== Math.floor(b.end / size)) {
        size *= 2;
        p--;
        frames.push(
          f(
            1,
            "用同一个掩码比较两个端点的网络地址。",
            [
              dotted(Math.floor(a.start / size) * size),
              dotted(Math.floor(b.end / size) * size),
            ],
            { 前缀长度: p },
          ),
        );
      }
      const extra = size - a.size - b.size;
      return [
        ...frames,
        f(
          2,
          extra
            ? "会额外覆盖其他地址，不能视为等价替换。"
            : "地址集合完全相同。实际合并还需检查下一跳等转发属性。",
          [dotted(Math.floor(a.start / size) * size) + "/" + p],
          { 多覆盖: extra },
        ),
      ];
    },
  ),
);
