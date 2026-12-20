import { useMemo, useState } from "react";
import type { Course, Subject } from "./model";
import {
  bank,
  latest,
  draw,
  subjects,
  type Attempt,
  type Item,
} from "./practiceCore";
import { Cause, causes, labels } from "./practiceFeedback";
type SetupProps = {
  courses: Course[];
  filter: string;
  log: Attempt[];
  exam: boolean;
  wrong: boolean;
  begin: (items: Item[]) => void;
  save: (a: Attempt) => void;
  minutes: number;
  setMinutes: (n: number) => void;
};
export function Setup({
  courses,
  filter,
  log,
  exam,
  wrong,
  begin,
  save,
  minutes,
  setMinutes,
}: SetupProps) {
  const all = useMemo(() => bank(courses), [courses]);
  const last = useMemo(() => latest(log), [log]);
  const [subject, setSubject] = useState<Subject | "">(
    () => all.find((q) => q.lesson === filter)?.subject ?? "",
  );
  const [chapter, setChapter] = useState(
    () => all.find((q) => q.lesson === filter)?.chapter ?? 0,
  );
  const [lesson, setLesson] = useState(filter);
  const [level, setLevel] = useState(0);
  const [cause, setCause] = useState("");
  const [limit, setLimit] = useState(exam ? 20 : 5);
  const course = courses.find((c) => c.id === subject);
  const pool = all.filter(
    (q) =>
      (!subject || q.subject === subject) &&
      (!chapter || q.chapter === chapter) &&
      (!lesson || q.lesson === lesson) &&
      (!level || q.difficulty === level) &&
      (!wrong ||
        (last.get(q.id)?.correct === false &&
          (!cause || last.get(q.id)?.cause === cause))),
  );
  const size = Math.min(pool.length, limit);
  return (
    <>
      <section className="card">
        <h2>
          {wrong ? "重练未订正的题目" : exam ? "自定义组卷" : "选择练习范围"}
        </h2>
        <p>
          {wrong
            ? "按每道题最后一次作答统计，重练答对后移出，历史记录保留。"
            : exam
              ? "本站原创单选练习，按科目轮流随机抽题。每题 1 分，交卷后统一解析。与正式考试卷型、分值不同。"
              : "每题提交后可查看解析。答错时可以记录错因，之后到错题本重练。"}
        </p>
        <div className="pq-grid">
          <label>
            科目
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value as Subject | "");
                setChapter(0);
                setLesson("");
              }}
            >
              <option value="">全部科目</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {subjects[c.id]}
                </option>
              ))}
            </select>
          </label>
          {course && (
            <>
              <label>
                章节
                <select
                  value={chapter}
                  onChange={(e) => {
                    setChapter(+e.target.value);
                    setLesson("");
                  }}
                >
                  <option value={0}>全部章节</option>
                  {course.chapters.map((c, i) => (
                    <option
                      key={i}
                      value={i + 1}
                      disabled={
                        !course.lessons.some(
                          (l) => l.chapter === i + 1 && l.quiz.length,
                        )
                      }
                    >
                      {i + 1} · {c.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                知识点
                <select
                  value={lesson}
                  onChange={(e) => setLesson(e.target.value)}
                >
                  <option value="">全部知识点</option>
                  {course.lessons
                    .filter(
                      (l) =>
                        (!chapter || l.chapter === chapter) && l.quiz.length,
                    )
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                </select>
              </label>
            </>
          )}
          <label>
            难度
            <select value={level} onChange={(e) => setLevel(+e.target.value)}>
              <option value={0}>全部难度</option>
              {labels.slice(1).map((l, i) => (
                <option key={l} value={i + 1}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          {wrong && (
            <label>
              错因
              <select value={cause} onChange={(e) => setCause(e.target.value)}>
                <option value="">全部错因</option>
                {causes.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            抽题上限
            <select value={limit} onChange={(e) => setLimit(+e.target.value)}>
              {[1, 3, 5, 10, 20, 40, 60].map((n) => (
                <option key={n} value={n}>
                  {n} 题
                </option>
              ))}
            </select>
          </label>
          {exam && (
            <label>
              考试时间
              <select
                value={minutes}
                onChange={(e) => setMinutes(+e.target.value)}
              >
                {[1, 5, 10, 15, 30, 45, 60, 90, 120, 180].map((n) => (
                  <option key={n} value={n}>
                    {n} 分钟
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="pq-row">
          <span aria-live="polite">范围内 {pool.length} 题</span>
          <button
            className="primary"
            disabled={!size}
            onClick={() => begin(draw(pool, size))}
          >
            {size
              ? (exam ? "开始考试" : wrong ? "开始重练" : "开始练习") +
                " · " +
                size +
                " 题"
              : "当前范围暂无题目"}
          </button>
        </div>
        <p className="pq-muted">
          原创题待人工复核。
          {exam
            ? "自动保存进度。离开后计时继续，若超时将在返回时交卷。"
            : "每次提交都会保存答题记录。"}
        </p>
      </section>
      {wrong &&
        pool.map((q) => {
          const a = last.get(q.id)!;
          return (
            <section className="card" key={q.id}>
              <small>
                {subjects[q.subject]} / {q.title} ·{" "}
                {new Date(a.time).toLocaleDateString("zh-CN")}
              </small>
              <p>{q.stem}</p>
              <div className="pq-row">
                <Cause entry={a} save={save} />
                <button onClick={() => begin([q])}>重做此题</button>
              </div>
            </section>
          );
        })}
    </>
  );
}
