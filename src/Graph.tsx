import { useMemo, useRef, useState, useLayoutEffect } from "react";
import type { Course } from "./model";
import { buildNetwork } from "./graphData";
import { subjects as subjectName } from "./practiceCore";
import "./graph.css";

type Props = { courses: Course[]; score: (id: string) => number };
export default function Graph({ courses, score }: Props) {
  const network = useMemo(() => buildNetwork(courses), [courses]);
  const [query, search] = useState(""),
    [subject, filter] = useState(""),
    [focus, setFocus] = useState("");
  const matches = network.nodes.filter(
    (n) =>
      (!subject || subject === n.subject) &&
      [n.title, n.id, n.goal]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const current = matches.find((n) => n.id === focus) ?? matches[0];
  const [size, setSize] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);
  function center() {
    const el = viewport.current;
    if (el)
      el.scrollTo(
        (el.scrollWidth - el.clientWidth) / 2,
        (el.scrollHeight - el.clientHeight) / 2,
      );
  }
  useLayoutEffect(center, [current?.id, size]);
  function choose(id: string) {
    setFocus(id);
    filter("");
    search("");
  }
  const controls = (
    <div className="g-controls">
      <input
        type="search"
        placeholder="搜索课程名或学习目标"
        aria-label="搜索图谱"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <select
        aria-label="筛选图谱科目"
        value={subject}
        onChange={(e) => filter(e.target.value)}
      >
        <option value="">四科全部</option>
        {courses.map((c) => (
          <option key={c.id} value={c.id}>
            {subjectName[c.id]}
          </option>
        ))}
      </select>
      <select
        aria-label="选择中心知识点"
        value={current?.id ?? ""}
        disabled={!current}
        onChange={(e) => setFocus(e.target.value)}
      >
        {matches.map((n) => (
          <option key={n.id} value={n.id}>
            {n.title} · {score(n.id)}%
          </option>
        ))}
      </select>
    </div>
  );
  if (!current)
    return (
      <section className="graph">
        <div className="card">
          {controls}
          <p>
            没有匹配的已开课程。
            <button onClick={() => choose("")}>清除筛选</button>
          </p>
        </div>
      </section>
    );
  const { before, after, other, notes } = network.nearby(current.id);
  const path = network.path(current.id);
  const target = [...path, ...after.flatMap((n) => network.path(n.id))].find(
    (n) => score(n.id) < 80,
  );
  type Node = typeof current;
  const left = before.map((node) => ({ node, kind: "前置" })),
    right = after.map((node) => ({ node, kind: "后续" }));
  other.forEach((node) =>
    (left.length < right.length ? left : right).push({
      node,
      kind: node.subject === current.subject ? "关联" : "跨科",
    }),
  );
  const height = Math.max(290, Math.max(left.length, right.length) * 108 + 24);
  const width = 782,
    mid = height / 2;
  const points = [left, right].flatMap((side, i) =>
    side.map((n, k) => ({
      ...n,
      x: i ? 666 : 116,
      y: mid + (k - (side.length - 1) / 2) * 108,
    })),
  );
  function tile(node: Node, kind: string, x: number, y: number) {
    return (
      <div
        className={"g-tile" + (node === current ? " g-current" : "")}
        style={{ left: x, top: y }}
        key={node.id}
      >
        <a href={"#lesson/" + node.id} title={node.title}>
          <small>
            {kind} · {subjectName[node.subject]}
          </small>
          <strong>{node.title}</strong>
          <span className="g-rate">
            <progress value={score(node.id)} max={100} aria-label="掌握程度" />
            {score(node.id)}%
          </span>
        </a>
        {node !== current && (
          <button
            title="以此为中心"
            aria-label={"聚焦" + node.title}
            onClick={() => choose(node.id)}
          >
            ◎
          </button>
        )}
      </div>
    );
  }
  return (
    <section className="graph">
      <div className="card">
        {controls}
        <div className="g-bar">
          <span>
            实线指向后续课程，虚线表示关联。拖动画布，点击标题学习，点 ◎ 展开。
          </span>
          <div>
            <button
              aria-label="缩小图谱"
              disabled={size <= 0.6}
              onClick={() =>
                setSize((s) => Math.max(0.6, Math.round(s * 10 - 2) / 10))
              }
            >
              −
            </button>
            <button
              title="重置大小并居中"
              onClick={() => {
                setSize(1);
                center();
              }}
            >
              {Math.round(size * 100)}%
            </button>
            <button
              aria-label="放大图谱"
              disabled={size >= 2}
              onClick={() =>
                setSize((s) => Math.min(2, Math.round(s * 10 + 2) / 10))
              }
            >
              ＋
            </button>
          </div>
        </div>
        <div
          ref={viewport}
          className="g-viewport"
          role="region"
          aria-label="局部知识图，可拖动或用方向键滚动"
          tabIndex={0}
          onPointerDown={(e) => {
            if (
              e.pointerType === "touch" ||
              e.button !== 0 ||
              (e.target as Element).closest("button,a")
            )
              return;
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            drag.current = {
              pointer: e.pointerId,
              x: e.clientX + el.scrollLeft,
              y: e.clientY + el.scrollTop,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.pointer === e.pointerId)
              e.currentTarget.scrollTo(d.x - e.clientX, d.y - e.clientY);
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        >
          <div
            style={{
              width: width * size,
              height: height * size,
              margin: "auto",
              overflow: "hidden",
            }}
          >
            <div
              className="g-stage"
              style={{ width, height, transform: "scale(" + size + ")" }}
            >
              <svg width={width} height={height} aria-hidden="true">
                <defs>
                  <marker
                    id="g-arrow"
                    viewBox="0 0 10 10"
                    markerWidth="6"
                    markerHeight="6"
                    refX="9"
                    refY="5"
                    orient="auto"
                  >
                    <path d="M0 0L10 5L0 10Z" fill="var(--accent)" />
                  </marker>
                </defs>
                {points.map(({ x, y, kind, node }) => {
                  const direct = kind === "前置" || kind === "后续";
                  const [x1, x2, y1, y2] =
                    x < width / 2
                      ? [x + 101, width / 2 - 102, y, mid]
                      : [width / 2 + 101, x - 102, mid, y];
                  const half = (x1 + x2) / 2;
                  return (
                    <path
                      key={node.id}
                      d={`M${x1},${y1} C${half},${y1} ${half},${y2} ${x2},${y2}`}
                      fill="none"
                      strokeWidth="2"
                      stroke={direct ? "var(--accent)" : "var(--muted)"}
                      strokeDasharray={direct ? "" : "5 4"}
                      markerEnd={direct ? "url(#g-arrow)" : undefined}
                    />
                  );
                })}
              </svg>
              {tile(current, "当前", width / 2, mid)}
              {points.map((p) => tile(p.node, p.kind, p.x, p.y))}
            </div>
          </div>
        </div>
        {points.length > 0 && (
          <details className="g-adjacent">
            <summary>相邻知识点（{points.length}）</summary>
            <div>
              {points.map(({ node, kind }) => (
                <button key={node.id} onClick={() => choose(node.id)}>
                  {kind} · {node.title}
                </button>
              ))}
            </div>
          </details>
        )}
        <p className="g-caption">
          已开课 {network.nodes.length} 节 · 筛选匹配 {matches.length}{" "}
          节。筛选只改变中心可选课，保留相邻知识点。
        </p>
      </div>
      <div className="card">
        <h3>推荐学习顺序</h3>
        <div className="g-path">
          {path.map((n, i) => (
            <span key={n.id}>
              {i > 0 && " → "}
              <a href={"#lesson/" + n.id}>
                {n.title} · {score(n.id)}%
              </a>
            </span>
          ))}
        </div>
        <p>
          {target ? (
            <>
              按前置顺序，建议先学掌握度低于 80% 的{" "}
              <a href={"#lesson/" + target.id}>{target.title}</a>。
            </>
          ) : (
            "这条路径与直接后续课均已达到 80%，可切换其他专题。"
          )}
        </p>
        {notes.size > 0 && <h3>为什么相连</h3>}
        {Array.from(notes, ([id, note]) => (
          <p key={id}>
            <a href={"#lesson/" + id}>
              {network.nodes.find((n) => n.id === id)?.title}
            </a>{" "}
            · {note}
          </p>
        ))}
      </div>
    </section>
  );
}
