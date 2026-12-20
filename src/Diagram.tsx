import type { Frame } from "./model";
function Tree({ frame: f }: { frame: Frame }) {
  const height = (Math.floor(Math.log2(f.cells.length)) + 1) * 64;
  const x = (i: number) => {
    const a = 2 ** Math.floor(Math.log2(i + 1));
    return ((i + 1.5 - a) * 640) / a;
  };
  const y = (i: number) => 32 + 64 * Math.floor(Math.log2(i + 1));
  return (
    <div className="diagram">
      <svg
        role="img"
        aria-label="二叉树结构，高亮节点为当前子树根"
        viewBox={"0 0 640 " + height}
        style={{ minWidth: f.cells.length > 15 ? 580 : 320, maxHeight: height }}
      >
        {f.cells.map((cell, i) =>
          !i || String(cell).endsWith("#") ? null : (
            <line
              key={i}
              x1={x(i)}
              y1={y(i)}
              x2={x((i - 1) >> 1)}
              y2={y((i - 1) >> 1)}
              stroke="var(--muted)"
              strokeWidth="2"
            />
          ),
        )}
        {f.cells.map((cell, i) =>
          String(cell).endsWith("#") ? null : (
            <g key={i} transform={"translate(" + x(i) + " " + y(i) + ")"}>
              <circle
                r="18"
                stroke="var(--accent)"
                strokeWidth="2"
                fill={f.active?.includes(i) ? "#087563" : "var(--paper)"}
              />
              <text
                y="6"
                textAnchor="middle"
                fontSize="18"
                fill={f.active?.includes(i) ? "#fff" : "var(--ink)"}
              >
                {String(cell).split("·")[1]}
              </text>
            </g>
          ),
        )}
      </svg>
    </div>
  );
}
function Gantt({ frame: f }: { frame: Frame }) {
  const pieces = f.cells.map((v) => {
    const [p, t] = String(v).split(" "),
      [start, end] = t.split("–").map(Number);
    return { p, start, end };
  });
  const width = Math.max(440, pieces.at(-1)!.end * 42);
  const colors = [
    "#687d89",
    "#116859",
    "#355ca0",
    "#804e99",
    "#9e5013",
    "#8d3849",
    "#296781",
    "#495631",
    "#6e5831",
  ];
  return (
    <div className="diagram">
      <svg
        role="img"
        aria-label="单核调度甘特图，横轴为时刻"
        width={width + 44}
        height="92"
      >
        {pieces.map(({ p, start, end }, i) => {
          const scale = width / pieces.at(-1)!.end;
          return (
            <g key={i} transform={"translate(" + (18 + start * scale) + " 4)"}>
              <rect
                width={(end - start) * scale - 1}
                height="48"
                rx="4"
                fill={colors[Number(p.slice(1)) || 0]}
              />
              <text
                y="30"
                x={((end - start) * scale) / 2}
                textAnchor="middle"
                fill="white"
              >
                {p}
              </text>
              <text y="70" fill="var(--ink)" textAnchor="middle">
                {start}
              </text>
              {i === pieces.length - 1 && (
                <text
                  y="70"
                  x={(end - start) * scale}
                  fill="var(--ink)"
                  textAnchor="middle"
                >
                  {end}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
function Chain({ frame: f }: { frame: Frame }) {
  const nodes = f.cells.map((x) => String(x).match(/^(.+)\((.+)\)→(.+)$/)!);
  const y = (i: number) => (i === nodes.length - 1 ? 122 : 36);
  const p = nodes.findIndex(
    (n, i) => f.active?.includes(i) && i < nodes.length - 1,
  );
  const prev = nodes.findIndex((n) => n[3] === "X");
  const pos =
    prev >= 0
      ? prev
      : p >= 0
        ? p
        : Math.max(0, nodes.findIndex((n) => n[1] === nodes.at(-1)![3]) - 1);
  const x = (i: number) =>
    i === nodes.length - 1
      ? ((nodes.at(-1)![3] === "NULL" && prev < 0 ? nodes.length - 2 : pos) +
          0.5) *
          115 +
        45
      : i * 115 + 45;
  return (
    <div className="diagram">
      <svg
        width={nodes.length * 115 + 75}
        height="165"
        role="img"
        aria-label="结点及 next 指针的指向"
      >
        <defs>
          <marker
            id="tip"
            orient="auto"
            refX="6"
            refY="3"
            markerWidth="7"
            markerHeight="7"
          >
            <path d="M0 0L6 3 0 6Z" fill="var(--accent)" />
          </marker>
        </defs>
        {nodes.map(([, name, value, to], i) => {
          const j = nodes.findIndex((n) => n[1] === to),
            diagonal = j !== -1 && y(i) !== y(j);
          return (
            <g key={name}>
              <rect
                x={x(i) - 35}
                y={y(i) - 20}
                width="70"
                height="40"
                rx="7"
                fill={f.active?.includes(i) ? "var(--soft)" : "var(--paper)"}
                stroke="var(--accent)"
              />
              <text x={x(i)} y={y(i) + 5} textAnchor="middle" fill="var(--ink)">
                {name} · {value}
              </text>
              {to !== "未设" && (
                <line
                  x1={x(i) + (diagonal ? 0 : 35)}
                  y1={y(i) + (diagonal ? (to === "X" ? 20 : -20) : 0)}
                  x2={j < 0 ? x(i) + 66 : x(j) - (diagonal ? 0 : 36)}
                  y2={
                    j < 0
                      ? y(i)
                      : y(j) + (diagonal ? (to === "X" ? -21 : 21) : 0)
                  }
                  strokeWidth="2"
                  stroke="var(--accent)"
                  markerEnd="url(#tip)"
                />
              )}
              {j < 0 && (
                <text x={x(i) + 72} y={y(i) + 5} fill="var(--muted)">
                  {to}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
export default function Diagram({ id, frame }: { id: string; frame: Frame }) {
  if (id.startsWith("ds-lab-tree-")) return <Tree frame={frame} />;
  if (id.startsWith("os-cpu-")) return <Gantt frame={frame} />;
  if (id === "ds-lab-list") return <Chain frame={frame} />;
  return null;
}
