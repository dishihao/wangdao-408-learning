import { written } from "./writtenBank";
import { getLesson, subjects, courseOf } from "./catalog";
import type { State, Patch } from "./data";
export default function Written({ s, patch }: { s: State; patch: Patch }) {
  return (
    <>
      <p>按步骤自行核对，不计入自动评分。草稿保存在本机并随备份迁移。</p>
      {written.map((q, i) => (
        <article key={q.id} className="chapter">
          <small>
            {i + 1} / {subjects[courseOf(q.lesson).id]} · {q.kind} · {q.review}
          </small>
          <h3>{q.stem}</h3>
          <textarea
            aria-label={"解答 " + (i + 1)}
            rows={4}
            placeholder="先独立解答，再展开参考步骤"
            value={s.writing[q.id] || ""}
            onChange={(e) =>
              patch({ writing: { ...s.writing, [q.id]: e.target.value } })
            }
          />
          <details>
            <summary>查看参考解答</summary>
            <p>{q.answer}</p>
            {q.code && <pre>{q.code}</pre>}
            <ol>
              {q.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <blockquote>{q.trap}</blockquote>
            <a href={"#lesson/" + q.lesson}>
              返回课程 · {getLesson(q.lesson)?.title}
            </a>
          </details>
        </article>
      ))}
    </>
  );
}
