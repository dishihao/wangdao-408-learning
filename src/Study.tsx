import { useState } from "react";
import { lessons, getLesson, courseOf, subjects, courses } from "./catalog";
import { day, mastery, restore, review, type Patch, type State } from "./data";
import {
  ArrowUpRight,
  Clock3,
  Flame,
  CheckCircle2,
  CalendarDays,
  ArrowRight,
  Network,
  Cpu,
  Workflow,
  PanelsTopLeft,
} from "lucide-react";
export const icons = [Workflow, Cpu, PanelsTopLeft, Network];
export function CourseCards({ s }: { s: State }) {
  return (
    <div className="grid4">
      {courses.map((c, i) => {
        const Icon = icons[i],
          n = c.lessons.filter((l) => s.done.includes(l.id)).length;
        return (
          <a
            className={"card course tone" + i}
            key={c.id}
            href={"#courses/" + c.id}
          >
            <div className="row">
              <i>
                <Icon />
              </i>
              <ArrowUpRight />
            </div>
            <h3>{subjects[c.id]}</h3>
            <small>
              {c.chapters.length} 章 ·{" "}
              {c.lessons.filter((l) => l.kind !== "case").length} 详解 ·{" "}
              {c.lessons.filter((l) => l.kind === "case").length} 短课
            </small>
            <progress max={c.lessons.length} value={n} />
            <small>
              已读 {n} / {c.lessons.length}
            </small>
          </a>
        );
      })}
    </div>
  );
}
function Cube() {
  return (
    <svg className="cube" viewBox="0 0 320 220" aria-hidden="true">
      <defs>
        <pattern id="grid" width="48" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M0 12L24 0 48 12 24 24Z"
            fill="none"
            stroke="#96e5cc"
            opacity=".17"
          />
        </pattern>
      </defs>
      <rect width="320" height="220" fill="url(#grid)" />
      {[2, 1, 0].map((i) => (
        <g
          key={i}
          transform={"translate(160 " + (65 + i * 35) + ")"}
          stroke="#98e8c6"
          strokeLinejoin="round"
        >
          <path d="M-98 0L0 48 98 0V14L0 62 -98 14Z" fill="#0a574c" />
          <path
            d="M0 48v14M0 -48L98 0 0 48 -98 0Z"
            fill={["#96efbb", "#28957a", "#127160"][i]}
          />
          {[0, 1, 2].map((x) => (
            <circle
              key={x}
              cx={56 + x * 10}
              cy={28 - x * 5}
              r="2"
              fill="white"
            />
          ))}
        </g>
      ))}
      <g
        transform="matrix(1 .49 -1 .49 160 65)"
        fill="none"
        stroke="#11584e"
        strokeWidth="4"
      >
        <rect x="-25" y="-25" width="50" height="50" rx="6" />
        <rect x="-12" y="-12" width="24" height="24" />
        {[0, 90, 180, 270].map((r) => (
          <path
            key={r}
            transform={"rotate(" + r + ")"}
            d="M-14 -25v-11 M0 -25v-11 M14 -25v-11"
          />
        ))}
      </g>
      <path
        d="M48 95v-45l32-16M268 119V65l32-16M49 160l-38 19"
        stroke="#91f7cc"
        strokeDasharray="4 4"
        fill="none"
      />
      <g fill="#d9ff91">
        <circle cx="80" cy="34" r="4" />
        <circle cx="300" cy="49" r="4" />
        <circle cx="11" cy="179" r="4" />
      </g>
    </svg>
  );
}
export function Study({
  page,
  s,
  patch,
}: {
  page: string;
  s: State;
  patch: Patch;
}) {
  const [msg, set] = useState("");
  const last = getLesson(s.last),
    next =
      last && !s.done.includes(last.id)
        ? last
        : lessons.find((l) => !s.done.includes(l.id)) || lessons[0];
  const due = lessons
    .map((l) => review(s, l))
    .filter((x) => x !== null && x.overdue >= 0)
    .sort((a, b) => b!.rank - a!.rank);
  const today = Math.floor((s.days[day()] || 0) / 60),
    left = s.date
      ? Math.round((Date.parse(s.date) - Date.parse(day())) / 86400000)
      : null;
  let streak = 0;
  while (s.days[day(-streak)]) streak++;
  const week = Array.from({ length: 7 }, (_, i) => day(i - 6)),
    log = s.log.filter((a) => a.time >= +new Date(week[0] + "T00:00:00"));
  const metrics = (
    <div className="grid4 metrics">
      {[
        [Clock3, "今日学习", today + " 分钟"],
        [Flame, "连续学习", streak + " 天"],
        [CheckCircle2, "到期复习", due.length + " 课"],
        [
          CalendarDays,
          "考试倒计时",
          left === null ? "设置日期" : left < 0 ? "日期已过" : left + " 天",
        ],
      ].map(([Icon, label, value]: any, i) => (
        <a
          className={"row card tone" + i}
          href={["#stats", "#stats", "#plan", "#settings"][i]}
          key={label}
        >
          <i>
            <Icon />
          </i>
          <div>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        </a>
      ))}
    </div>
  );
  if (page === "settings")
    return (
      <section className="card settings">
        <h2>备考目标</h2>
        <label>
          考试日期
          <input
            type="date"
            value={s.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </label>
        <form
          key={[s.minutes, s.target, s.level].join()}
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            patch({
              minutes: Number(d.get("minutes")),
              target: Number(d.get("target")),
              level: d.get("level") as State["level"],
            });
            set("已更新计划");
          }}
        >
          <label>
            每日可用时间（分钟）
            <input
              required
              name="minutes"
              type="number"
              min={10}
              max={720}
              defaultValue={s.minutes}
            />
          </label>
          <label>
            目标分数
            <input
              required
              name="target"
              type="number"
              min={1}
              max={150}
              defaultValue={s.target}
            />
          </label>
          <label>
            当前基础
            <select name="level" defaultValue={s.level}>
              {["零基础", "已入门", "强化"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button className="primary">保存计划</button>
        </form>
        <h2>本地学习数据</h2>
        <p>
          记录保存在此浏览器。清除站点数据或更换设备前，请先导出。恢复时可选择取消或整份替换。
        </p>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(s)], { type: "application/json" }),
            );
            a.download = "408-" + day() + ".json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          }}
        >
          导出 JSON
        </button>
        <label>
          恢复备份
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                if (f.size > 20000000) throw Error();
                const d = restore(JSON.parse(await f.text()), lessons);
                if (
                  confirm(
                    "用备份替换当前记录？包含 " + d.log.length + " 次答题。",
                  )
                ) {
                  patch(d);
                  set("备份已恢复");
                }
              } catch {
                set(
                  "恢复失败，检查文件大小（20 MB 内）、版本（v1）和课程记录。原数据未改动。",
                );
              }
            }}
          />
        </label>
        <p role="status">{msg}</p>
      </section>
    );
  if (page === "stats")
    return (
      <>
        {metrics}
        <section className="card">
          <h2>近七天学习报告</h2>
          <p>
            共学习{" "}
            {Math.floor(week.reduce((n, d) => n + (s.days[d] || 0), 0) / 60)}{" "}
            分钟，作答 {log.length} 次，答对{" "}
            {log.filter((a) => a.correct).length} 次。
          </p>
          {week.map((d) => (
            <div className="row bar" key={d}>
              {d.slice(5)}
              <progress
                max={Math.max(
                  s.minutes * 60,
                  ...week.map((k) => s.days[k] || 0),
                )}
                value={s.days[d] || 0}
              />
              {Math.floor((s.days[d] || 0) / 60)} 分钟
            </div>
          ))}
          <small>
            仅统计前台有近期活动的课程、实验和练习时间，每 10 秒记录一次。
          </small>
        </section>
        <h2>已练课程 · 掌握度从低到高</h2>
        <p>
          读完计 20 分。近五次答对数除以作答数（至少按三次计），再乘 80
          分。仅供安排复习。
        </p>
        {lessons
          .filter((l) => s.log.some((a) => a.lesson === l.id))
          .sort((a, b) => mastery(s, a.id) - mastery(s, b.id))
          .map((l) => (
            <a className="item" key={l.id} href={"#practice/" + l.id}>
              {l.title} <b>{mastery(s, l.id)}% →</b>
            </a>
          ))}
      </>
    );
  const tasks = [
    ...due.map((x) => x!.l),
    ...lessons.filter(
      (l) => !s.done.includes(l.id) && !due.some((x) => x!.l === l),
    ),
  ].slice(
    0,
    Math.max(
      1,
      Math.ceil(s.minutes / { 零基础: 30, 已入门: 20, 强化: 15 }[s.level]),
    ),
  );
  const plan = (
    <section className="card">
      <div className="row">
        <h3>今日计划</h3>
        <a href="#settings">
          {s.level} · {s.minutes} 分钟 · 目标 {s.target} 分
        </a>
      </div>
      <progress max={s.minutes} value={today} />
      {tasks.slice(0, page === "home" ? 3 : tasks.length).map((l, i) => (
        <a
          className="item"
          key={l.id}
          href={(i < due.length ? "#practice/" : "#lesson/") + l.id}
        >
          <span>
            <small>
              {i < due.length ? "复习" : "新课"}　{subjects[courseOf(l.id).id]}
              　
            </small>
            {l.title}
          </span>
          <ArrowRight />
        </a>
      ))}
      {!tasks.length && <a href="#practice">本轮已读完，进入专项练习 →</a>}
    </section>
  );
  if (page === "plan")
    return (
      <>
        {metrics}
        {plan}
        <h2>复习顺序如何确定？</h2>
        <p>
          答错后立即复习。连续答对后，依次间隔 1、3、7、14、30
          天。到期课程按超期天数、历史错误率、错误次数和题目难度加权排序，剩余时间按章节顺序安排新课。
        </p>
        <a href="#settings">调整每日时间与基础 →</a>
      </>
    );
  return (
    <>
      <div className="hero">
        <div>
          <small>
            408 / {subjects[courseOf(next.id).id]}　·　第 {next.chapter} 章
          </small>
          <h1>{next.title}</h1>
          <p>{next.goal}</p>
          <a className="primary" href={"#lesson/" + next.id}>
            {last ? "继续学习" : "开始学习"}
            <ArrowRight />
          </a>
        </div>
        <Cube />
      </div>
      {metrics}
      <div className="row">
        <h2>四科课程</h2>
        <a href="#courses">全部章节 →</a>
      </div>
      <CourseCards s={s} />
      {plan}
    </>
  );
}
