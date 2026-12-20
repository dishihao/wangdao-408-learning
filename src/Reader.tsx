import katex from "katex";
import "katex/dist/katex.min.css";
import { Star } from "lucide-react";
import { getLesson, courseOf, subjects } from "./catalog";
import { mastery, type State, type Patch } from "./data";
import type { Lesson } from "./model";
import LabPlayer from "./LabPlayer";
import { useState } from "react";
export default function Reader({
  l,
  s,
  patch,
}: {
  l: Lesson;
  s: State;
  patch: Patch;
}) {
  const c = courseOf(l.id),
    labs = c.labs.filter((x) => x.lesson === l.id),
    [lab, select] = useState(labs[0]);
  function toggle(k: "stars" | "done") {
    patch({
      [k]: s[k].includes(l.id)
        ? s[k].filter((x) => x !== l.id)
        : [...s[k], l.id],
    });
  }
  const [pick, choose] = useState<number | null>(null);
  const next = c.lessons[c.lessons.indexOf(l) + 1];
  return (
    <div className="reader">
      <aside className="toc">
        <a href={"#courses/" + c.id}>{subjects[c.id]}</a>
        {c.lessons.map((x) => (
          <a
            key={x.id}
            className={x === l ? "sel" : ""}
            href={"#lesson/" + x.id}
          >
            {x.chapter} · {x.title}
          </a>
        ))}
      </aside>
      <article>
        <div className="row">
          <a href={"#courses/" + c.id}>
            第 {l.chapter} 章 / {c.chapters[l.chapter - 1].title}
          </a>
          <button onClick={() => toggle("stars")}>
            <Star />
            {s.stars.includes(l.id) ? "已收藏" : "收藏"}
          </button>
        </div>
        <h1>{l.title}</h1>
        {l.kind === "case" ? (
          <>
            <small>案例短课 · 待知识审查</small>
            <h2 id="concept">核心原理</h2>
            <p className="tip">{l.definition}</p>
            <h2 id="example">先试着解答</h2>
            <p>{l.example}</p>
            <details className="card">
              <summary>展开例题解析</summary>
              <p>{l.solution[0]}</p>
            </details>
          </>
        ) : (
          <>
            <p className="tip">{l.goal}</p>
            <small>先备知识　{l.before}</small>
            <h2 id="concept">从直觉出发</h2>
            <p>{l.intro}</p>
            <blockquote>{l.analogy}</blockquote>
            <p>{l.definition}</p>
            <h2 id="logic">运行原理</h2>
            <ol>
              {l.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            {l.formula && (
              <div
                className="math"
                dangerouslySetInnerHTML={{
                  __html: katex.renderToString(l.formula, {
                    displayMode: true,
                    throwOnError: false,
                  }),
                }}
              />
            )}
            <p>{l.derive}</p>
          </>
        )}
        {lab && (
          <section id="demo">
            <h2>动手实验</h2>
            {labs.length > 1 && (
              <select
                aria-label="选择实验"
                value={lab.id}
                onChange={(e) =>
                  select(labs.find((x) => x.id === e.target.value)!)
                }
              >
                {labs.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
            )}
            <LabPlayer key={lab.id} lab={lab} />
          </section>
        )}
        {l.kind === "case" ? (
          <section id="summary">
            <h2>随堂判断</h2>
            <p>{l.quiz[0].stem}</p>
            <div className="row">
              {l.quiz[0].options.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={pick === i}
                  onClick={() => choose(i)}
                >
                  {t}
                </button>
              ))}
            </div>
            <p role="status">
              {pick === null
                ? "随堂试答不计分。进入掌握自测可保存练习记录。"
                : (pick === l.quiz[0].answer ? "答对了。" : "再想一想。") +
                  l.quiz[0].analysis}
            </p>
          </section>
        ) : (
          <>
            <h2 id="example">例题拆解</h2>
            <b>{l.example}</b>
            <ol>
              {l.solution.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <h2 id="summary">易错点与小结</h2>
            <blockquote>{l.trap}</blockquote>
            <p>{l.focus}</p>
            <p className="tip">{l.summary}</p>
          </>
        )}
        <div className="row">
          <a className="primary" href={"#practice/" + l.id}>
            掌握自测
          </a>
          <button onClick={() => toggle("done")}>
            {s.done.includes(l.id) ? "已读完 ✓" : "标记读完"}
          </button>
          {next && <a href={"#lesson/" + next.id}>下一课 →</a>}
        </div>
        <h3>关联课程</h3>
        <div className="row">
          {l.related.map((id) => (
            <a key={id} href={"#lesson/" + id}>
              {getLesson(id)?.title}
            </a>
          ))}
        </div>
        <h3 id="note">我的笔记</h3>
        <textarea
          rows={6}
          aria-label="我的笔记"
          placeholder="用自己的话写下关键步骤，自动保存在此浏览器。"
          value={s.notes[l.id] || ""}
          onChange={(e) =>
            patch({ notes: { ...s.notes, [l.id]: e.target.value } })
          }
        />
      </article>
      <aside className="toc">
        <b>掌握度 {mastery(s, l.id)}%</b>
        <progress max={100} value={mastery(s, l.id)} />
        {Object.entries(
          l.kind === "case"
            ? {
                concept: "核心原理",
                example: "例题解析",
                ...(lab ? { demo: "动手实验" } : {}),
                summary: "随堂判断",
                note: "我的笔记",
              }
            : {
                concept: "直觉与定义",
                logic: "运行原理",
                ...(lab ? { demo: "动手实验" } : {}),
                example: "例题拆解",
                summary: "易错点与小结",
                note: "我的笔记",
              },
        ).map(([k, v]) => (
          <button
            key={k}
            onClick={() => document.getElementById(k)?.scrollIntoView()}
          >
            {v}
          </button>
        ))}
        <a href={"#practice/" + l.id}>掌握自测 →</a>
      </aside>
    </div>
  );
}
