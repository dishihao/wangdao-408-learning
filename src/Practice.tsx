import { useLayoutEffect, useEffect, useRef, useState } from "react";
import type { Course } from "./model";
import type { State } from "./data";
import { bank, grade, subjects, type Attempt, type Item } from "./practiceCore";
import { Setup } from "./practiceSetup";
import { clock, labels, letter, Explanation, Report } from "./practiceFeedback";
import "./practice.css";
export type { Attempt } from "./practiceCore";

type Props = {
  draft: State["draft"];
  saveDraft: (d: State["draft"]) => void;
  courses: Course[];
  mode: "practice" | "exam" | "wrong";
  filter: string;
  log: Attempt[];
  record: (a: Attempt[]) => void;
};
export default function Practice({
  courses,
  mode,
  filter,
  log,
  record,
  draft,
  saveDraft,
}: Props) {
  const exam = mode === "exam",
    wrong = mode === "wrong";
  const [saved] = useState(() => (exam ? draft : null));
  const [minutes, setMinutes] = useState(saved?.minutes ?? 30);
  const [paper, setPaper] = useState<Item[]>(() => {
    if (!saved) return [];
    const all = bank(courses);
    return saved.ids.map((id) => all.find((q) => q.id === id)!);
  });
  const [index, setIndex] = useState(saved?.index ?? 0);
  const [answers, setAnswers] = useState<number[]>(saved?.answers ?? []);
  const [entries, setEntries] = useState<(Attempt | undefined)[]>([]);
  const [done, setDone] = useState(false);
  const [start, setStart] = useState(saved?.start ?? 0);
  const [now, setNow] = useState(Date.now);
  const [confirming, setConfirming] = useState(false);
  const finished = useRef(false);
  const top = useRef<HTMLHeadingElement>(null);
  const current = paper[index];
  const picked = answers[index];
  const entry = entries[index];
  const remaining = start + minutes * 60000 - now;
  const count = answers.filter((x) => x >= 0).length;
  const active = paper.length > 0 && !done;
  useLayoutEffect(() => {
    if (exam && active)
      saveDraft({
        ids: paper.map((q) => q.id),
        index,
        answers,
        start,
        minutes,
      });
  }, [exam, active, paper, index, answers, start, minutes]);
  function reset() {
    if (exam) saveDraft(null);
    setPaper([]);
    setDone(false);
    setIndex(0);
    setConfirming(false);
  }
  function begin(next: Item[]) {
    if (!next.length) return;
    reset();
    finished.current = false;
    const t = Date.now();
    setStart(t);
    setNow(t);
    setPaper(next);
    setAnswers(next.map(() => -1));
    setEntries(next.map(() => undefined));
  }
  function save(a: Attempt) {
    setEntries((prev) => prev.map((x) => (x?.id === a.id ? a : x)));
    record([a]);
  }
  function finish() {
    if (finished.current) return;
    finished.current = true;
    if (exam) saveDraft(null);
    const t = Date.now();
    const result = paper.map((q, i) => entries[i] ?? grade(q, answers[i], t));
    const pending = result.filter((_, i) => !entries[i]);
    if (pending.length) record(pending);
    setNow(t);
    setEntries(result);
    setDone(true);
  }
  function choose(i: number) {
    if (entry || finished.current) return;
    if (exam && Date.now() >= start + minutes * 60000) {
      finish();
      return;
    }
    setAnswers((prev) => prev.map((x, j) => (j === index ? i : x)));
  }
  function submitOne() {
    if (entry || picked < 0) return;
    const a = grade(current, picked, Date.now());
    setEntries((prev) => prev.map((x, j) => (j === index ? a : x)));
    record([a]);
  }
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    const onVisible = () => setNow(Date.now());
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active]);
  useEffect(() => {
    if (active && exam && remaining <= 0) finish();
  });
  useEffect(() => {
    if (paper.length) top.current?.focus();
  }, [index, paper, done]);
  useEffect(() => {
    if (!active) return;
    function keys(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        confirming ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLInputElement
      )
        return;
      const n = Number(e.key);
      if (n >= 1 && n <= current.options.length) choose(n - 1);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  const title = exam ? "限时模拟练习" : wrong ? "错题本" : "题库练习";
  return (
    <div className="practice">
      <h1 tabIndex={-1} ref={top}>
        {done ? "答题报告" : title}
      </h1>
      {!paper.length ? (
        <Setup
          {...{
            courses,
            filter,
            log,
            exam,
            wrong,
            begin,
            save,
            minutes,
            setMinutes,
          }}
        />
      ) : done ? (
        <Report
          {...{ paper, entries, answers, reset, begin, save }}
          elapsed={exam ? Math.min(minutes * 60000, now - start) : now - start}
        />
      ) : (
        <section className="card">
          <div className="pq-row">
            <strong>
              第 {index + 1} / {paper.length} 题{" "}
              {exam && <small> · 本机续答，离开后仍计时</small>}
            </strong>
            <span role="timer">
              {exam ? "剩余 " : "用时 "}
              {clock(exam ? remaining : now - start)}
            </span>
          </div>
          <progress
            max={paper.length}
            value={exam ? count : entries.filter(Boolean).length}
            aria-label="作答进度"
          />
          <p className="pq-muted">
            {subjects[current.subject]} / {current.unit} ·{" "}
            {labels[current.difficulty]} · 单选 · {current.review}
          </p>
          <h2>{current.stem}</h2>
          <div className="pq-choices">
            {current.options.map((o, i) => (
              <button
                key={i}
                aria-pressed={picked === i}
                disabled={!!entry}
                onClick={() => choose(i)}
                className={entry && current.answer === i ? "pq-right" : ""}
              >
                <b>{letter(i)}</b> {o}{" "}
                {entry &&
                  (i === current.answer
                    ? "（正确）"
                    : picked === i
                      ? "（错选）"
                      : "")}
              </button>
            ))}
          </div>
          {!exam && entry && (
            <Explanation item={current} entry={entry} save={save} />
          )}
          <div className="pq-row">
            <button
              onClick={() => {
                if (
                  window.confirm(
                    exam
                      ? "退出将丢失本次答卷，确定退出？"
                      : "已提交的记录会保留，确定退出？",
                  )
                )
                  reset();
              }}
            >
              退出
            </button>
            {exam && index > 0 && (
              <button onClick={() => setIndex(index - 1)}>上一题</button>
            )}
            {!exam && !entry ? (
              <button
                className="primary"
                disabled={picked < 0}
                onClick={submitOne}
              >
                提交答案
              </button>
            ) : index + 1 < paper.length ? (
              <button className="primary" onClick={() => setIndex(index + 1)}>
                下一题
              </button>
            ) : !exam ? (
              <button className="primary" onClick={finish}>
                查看报告
              </button>
            ) : null}
          </div>
          {exam && (
            <>
              <h3>答题卡 · 已选 {count} 题</h3>
              <div className="pq-map">
                {answers.map((x, i) => (
                  <button
                    key={i}
                    aria-current={i === index ? "step" : undefined}
                    onClick={() => setIndex(i)}
                  >
                    {i + 1} · {x === -1 ? "—" : letter(x)}
                  </button>
                ))}
              </div>
              {confirming ? (
                <div className="pq-row">
                  <strong>
                    还有 {paper.length - count} 题未答，确定交卷？
                  </strong>
                  <button onClick={() => setConfirming(false)}>继续检查</button>
                  <button className="primary" onClick={finish}>
                    确认交卷
                  </button>
                </div>
              ) : (
                <button className="primary" onClick={() => setConfirming(true)}>
                  交卷
                </button>
              )}
            </>
          )}
          <p className="pq-muted">
            数字键 1 至 {current.options.length} 可选择答案。
            {exam ? "关闭页面后计时继续，若超时将在返回时交卷。" : ""}
          </p>
        </section>
      )}
    </div>
  );
}
