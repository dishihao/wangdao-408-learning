import Diagram from "./Diagram";
import { useState, useEffect, useRef, useMemo } from "react";
import type { Lab } from "./model";
import {
  Expand,
  Shuffle,
  RotateCcw,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
export default function LabPlayer({ lab }: { lab: Lab }) {
  const [raw, set] = useState(lab.initial),
    [i, step] = useState(0),
    [play, go] = useState(false),
    [speed, rate] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const { frames, error } = useMemo(() => {
    try {
      return { frames: lab.run(raw) };
    } catch (e) {
      return { error: String(e).replace(/^Error: /, ""), frames: [] };
    }
  }, [lab, raw]);
  const f = frames[i],
    end = frames.length - 1;
  function jump(n: number) {
    go(false);
    step(Math.max(0, Math.min(end, n)));
  }
  function edit(t: string) {
    jump(0);
    set(t);
  }
  function toggle() {
    if (i === end) step(0);
    go(!play);
  }
  useEffect(() => {
    if (!play) return;
    if (i >= end) {
      go(false);
      return;
    }
    const t = setTimeout(() => step(i + 1), 1300 / speed);
    return () => clearTimeout(t);
  }, [i, end, play, speed]);
  return (
    <div
      className="card player"
      ref={ref}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== ref.current) return;
        if (["ArrowRight", "ArrowLeft", " "].includes(e.key)) {
          e.preventDefault();
          if (e.key === " ") toggle();
          else jump(i + (e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div className="row">
        <h3>{lab.title}</h3>
        <button
          aria-label="全屏"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : ref.current?.requestFullscreen?.()
          }
        >
          <Expand />
        </button>
      </div>
      <label>
        {lab.hint}
        <input
          aria-label="实验参数"
          maxLength={600}
          value={raw}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <div className="row">
        <button onClick={() => edit(lab.random())}>
          <Shuffle />
          随机
        </button>
        <button onClick={() => edit(lab.initial)}>
          <RotateCcw />
          重置
        </button>
        <select
          aria-label="播放速度"
          value={speed}
          onChange={(e) => rate(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2, 4].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      {!f ? (
        <p role="alert">{error || "请检查输入"}</p>
      ) : (
        <>
          <div className="stage">
            <Diagram id={lab.id} frame={f} />
            <div className="cells">
              {f.cells.map((x, j) => (
                <span className={f.active?.includes(j) ? "hot" : ""} key={j}>
                  {x}
                </span>
              ))}
            </div>
            <p aria-live="polite">{f.text}</p>
            <div className="row">
              {Object.entries({
                ...f.vars,
                ...(f.comparisons != null ? { 比较: f.comparisons } : {}),
                ...(f.moves != null ? { 移动: f.moves } : {}),
              }).map(([k, v]) => (
                <small key={k}>
                  {k} = {v}
                </small>
              ))}
            </div>
          </div>
          <input
            aria-label="步骤"
            type="range"
            min="0"
            max={end}
            value={i}
            onChange={(e) => jump(+e.target.value)}
          />
          <div className="row">
            <button disabled={!i} onClick={() => jump(i - 1)}>
              <ChevronLeft />
              上一步
            </button>
            <button className="primary" onClick={toggle}>
              {play ? (
                <>
                  <Pause />
                  暂停
                </>
              ) : (
                <>
                  <Play />
                  播放
                </>
              )}
            </button>
            <button disabled={i === end} onClick={() => jump(i + 1)}>
              下一步
              <ChevronRight />
            </button>
            <small>
              {i + 1} / {end + 1}
            </small>
          </div>
          <pre>
            {lab.code.map((x, j) => (
              <div key={j} className={j === f.line ? "current" : ""}>
                {j + 1}　
                {x
                  .split(/\b(for|while|if|return|else|int)\b/)
                  .map((y, k) => (k % 2 ? <b key={k}>{y}</b> : y))}
              </div>
            ))}
          </pre>
          <small>{lab.complexity}</small>
        </>
      )}
    </div>
  );
}
