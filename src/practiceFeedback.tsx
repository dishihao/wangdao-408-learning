import { useState } from "react";
import { subjects, type Attempt, type Item } from "./practiceCore";
export const labels = ["", "基础", "进阶", "综合"];
export const letter = (i: number) =>
  i < 0 ? "未作答" : String.fromCharCode(65 + i);
export const causes = [
  "待归类",
  "概念不清",
  "步骤遗漏",
  "计算错误",
  "审题失误",
  "时间不足",
  "未作答",
];
export function clock(ms: number) {
  const n = Math.ceil(Math.max(ms, 0) / 1000);
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
export function Cause({
  entry,
  save,
}: {
  entry: Attempt;
  save: (a: Attempt) => void;
}) {
  return (
    <label>
      错因
      <select
        value={entry.cause}
        onChange={(e) => save({ ...entry, cause: e.target.value })}
      >
        {causes.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  );
}
export function Explanation({
  item,
  entry,
  save,
}: {
  item: Item;
  entry: Attempt;
  save: (a: Attempt) => void;
}) {
  return (
    <section className="explain">
      <div className="pq-row">
        <strong>
          {entry.correct
            ? "回答正确"
            : entry.choice === -1
              ? "未作答"
              : "再想一步"}{" "}
          · 正确答案 {letter(item.answer)}
        </strong>
        {!entry.correct && <Cause entry={entry} save={save} />}
      </div>
      <p>{item.analysis}</p>
      {item.options.length > 2 &&
        item.reasons.map((r, i) => (
          <p key={i}>
            <b>
              {letter(i)} · {i === item.answer ? "正确" : "错误"}
            </b>
            　{r}
          </p>
        ))}
      <p>
        <b>{item.options.length === 2 ? "回顾" : "易错点"}</b>　{item.trap}
      </p>
      <a href={"#lesson/" + item.lesson}>回到课程 · {item.title} →</a>
    </section>
  );
}

type ReportProps = {
  paper: Item[];
  entries: (Attempt | undefined)[];
  answers: number[];
  elapsed: number;
  reset: () => void;
  begin: (items: Item[]) => void;
  save: (a: Attempt) => void;
};
export function Report({
  paper,
  entries,
  answers,
  elapsed,
  reset,
  begin,
  save,
}: ReportProps) {
  const [reviewErrors, setReviewErrors] = useState(false);
  const count = answers.filter((x) => x >= 0).length;
  const right = entries.filter((x) => x?.correct).length;
  return (
    <>
      <section className="card">
        <h2>
          {right} / {paper.length} 题正确 ·{" "}
          {Math.round((100 * right) / paper.length)}%
        </h2>
        <p>
          答错 {count - right} 题　未答 {paper.length - count} 题　用时{" "}
          {clock(elapsed)}
        </p>
        {Array.from(new Set(paper.map((q) => q.subject))).map((s) => (
          <p key={s}>
            {subjects[s]}　
            {
              paper.filter((q, i) => q.subject === s && entries[i]?.correct)
                .length
            }{" "}
            / {paper.filter((q) => q.subject === s).length}
          </p>
        ))}
        <div className="pq-row">
          <button onClick={reset}>重新选题</button>
          {right < paper.length && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={reviewErrors}
                  onChange={(e) => setReviewErrors(e.target.checked)}
                />{" "}
                仅看错题与未答
              </label>
              <button
                className="primary"
                onClick={() =>
                  begin(paper.filter((_, i) => !entries[i]?.correct))
                }
              >
                重练本次错题
              </button>
            </>
          )}
        </div>
      </section>
      {paper.map((q, i) =>
        reviewErrors && entries[i]?.correct ? null : (
          <details className="card" key={q.id}>
            <summary>
              第 {i + 1} 题 ·{" "}
              {entries[i]?.correct
                ? "正确"
                : answers[i] === -1
                  ? "未答"
                  : "错误"}
              　{q.stem}
            </summary>
            {q.options.map((o, j) => (
              <p key={j}>
                {letter(j)}　{o}
                {answers[i] === j ? "　← 你的选择" : ""}
              </p>
            ))}
            <Explanation item={q} entry={entries[i]!} save={save} />
          </details>
        ),
      )}
    </>
  );
}
