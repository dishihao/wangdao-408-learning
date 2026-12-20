import { useLayoutEffect, lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { get, set, createStore } from "idb-keyval";
import {
  House,
  BookOpen,
  FlaskConical,
  Waypoints,
  PenLine,
  Timer,
  Bookmark,
  Calendar,
  ChartColumn,
  Settings,
  Search,
  Moon,
  Sun,
  Menu,
  BookX,
  ArrowRight,
} from "lucide-react";
import {
  courses,
  lessons,
  subjects,
  labs,
  getLesson,
  courseOf,
} from "./catalog";
import {
  type State,
  type Patch,
  day,
  initial,
  mergeLog,
  restore,
} from "./data";
import { Study, CourseCards } from "./Study";
import LabPlayer from "./LabPlayer";
import "./style.css";
import { scope } from "./scope";
import Written from "./Written";
const Graph = lazy(() => import("./Graph")),
  Reader = lazy(() => import("./Reader")),
  Practice = lazy(() => import("./Practice"));
import { mastery } from "./data";
const links = {
  home: ["学习首页", House],
  courses: ["课程目录", BookOpen],
  labs: ["交互实验室", FlaskConical],
  graph: ["知识图谱", Waypoints],
  practice: ["题库练习", PenLine],
  written: ["综合应用", PenLine],
  exam: ["计时训练", Timer],
  wrong: ["错题本", BookX],
  notes: ["收藏与笔记", Bookmark],
  plan: ["学习计划", Calendar],
  stats: ["学习统计", ChartColumn],
  settings: ["设置与备份", Settings],
} as const;
const db = createStore("zhizhan408", "student");
function App({ start, canSave }: { start: State; canSave: boolean }) {
  const [s, update] = useState(start),
    [hash, route] = useState(location.hash),
    [open, menu] = useState(false),
    [search, query] = useState(""),
    [error, warn] = useState(!canSave);
  const [page, id = ""] = (hash.slice(1) || "home").split("/");
  const patch: Patch = (v) => update((prev) => ({ ...prev, ...v }));
  const lesson = getLesson(id),
    lab = labs.find((x) => x.id === id);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = s.dark ? "dark" : "light";
    if (!canSave) return;
    // A same-tab reload may interrupt the final IndexedDB transaction.
    const key = "zhizhan408-pending";
    const pending = JSON.stringify(s);
    try {
      sessionStorage.setItem(key, pending);
    } catch {
      /* IndexedDB still available */
    }
    set("v1", s, db)
      .then(() => {
        try {
          if (sessionStorage.getItem(key) === pending)
            sessionStorage.removeItem(key);
        } catch {
          /* Storage disabled */
        }
      })
      .catch(() => warn(true));
  }, [s]);
  useEffect(() => {
    function change() {
      route(location.hash);
      window.scrollTo(0, 0);
      menu(false);
      query("");
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        menu(false);
        query("");
      }
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes((e.target as Element).tagName)
      ) {
        e.preventDefault();
        document.getElementById("search")?.focus();
      }
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (page === "lesson" && lesson) patch({ last: id });
    if (
      !["lesson", "lab", "written", "practice", "exam", "wrong"].includes(page)
    )
      return;
    let recent = Date.now();
    function touch() {
      recent = Date.now();
    }
    const events = ["keydown", "pointerdown", "scroll", "focus"];
    events.forEach((k) => window.addEventListener(k, touch));
    const t = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - recent < 120000
      )
        update((v) => ({
          ...v,
          days: { ...v.days, [day()]: (v.days[day()] || 0) + 10 },
        }));
    }, 10000);
    return () => {
      clearInterval(t);
      events.forEach((k) => window.removeEventListener(k, touch));
    };
  }, [hash]);
  const label = Object.hasOwn(links, page)
    ? links[page as keyof typeof links][0]
    : page === "lesson"
      ? "课程学习"
      : "交互实验室";
  function body() {
    if (page === "written") return <Written s={s} patch={patch} />;
    if (page === "lesson" && lesson)
      return <Reader key={id} l={lesson} s={s} patch={patch} />;
    if (page === "graph")
      return <Graph courses={courses} score={(k) => mastery(s, k)} />;
    if (page === "practice" || page === "exam" || page === "wrong")
      return (
        <Practice
          draft={s.draft}
          saveDraft={(draft) => patch({ draft })}
          courses={courses}
          key={hash}
          mode={page}
          filter={lesson ? id : ""}
          log={s.log}
          record={(batch) =>
            update((v) => ({ ...v, log: mergeLog(v.log, batch) }))
          }
        />
      );
    if (page === "lab" && lab)
      return (
        <>
          <div className="row">
            <a href="#labs">← 所有实验</a>
            <a href={"#lesson/" + lab.lesson}>
              学习原理 · {getLesson(lab.lesson)?.title}
            </a>
          </div>
          <LabPlayer key={id} lab={lab} />
        </>
      );
    if (page === "labs")
      return courses.map((c) => (
        <section key={c.id}>
          <h2>{subjects[c.id]}</h2>
          <div className="grid3">
            {c.labs.map((x) => (
              <a key={x.id} className="card lab" href={"#lab/" + x.id}>
                <FlaskConical />
                {x.title}
                <ArrowRight />
              </a>
            ))}
          </div>
        </section>
      ));
    if (page === "courses")
      return (
        <>
          <CourseCards s={s} />
          <p>
            详解课含分步讲解和实验。案例短课提供要点、例题和判断题，部分附实验。内容待知识复核。主线、辅助和拓展是教学建议，尚未逐条对照官方大纲。
          </p>
          {courses
            .filter((c) => !id || c.id === id)
            .map((c) => (
              <section key={c.id}>
                <h2>{subjects[c.id]}</h2>
                {c.chapters.map((ch, i) => {
                  const list = c.lessons.filter((x) => x.chapter === i + 1),
                    more = ch.topics.filter(
                      (t) => !list.some((x) => x.title === t),
                    );
                  return (
                    <div className="card chapter" key={i}>
                      <div className="row">
                        <h3>
                          {i + 1}. {ch.title}
                        </h3>
                        <small>
                          已读{" "}
                          {list.filter((x) => s.done.includes(x.id)).length} /{" "}
                          {list.length}
                        </small>
                      </div>
                      {list.map((x) => (
                        <a key={x.id} className="item" href={"#lesson/" + x.id}>
                          <span>
                            {x.title}　
                            <small>
                              {scope(x.title)} ·{" "}
                              {x.kind === "case" ? "案例短课" : "详解课"}
                              {c.labs.some((a) => a.lesson === x.id)
                                ? " · 含实验"
                                : ""}
                            </small>
                          </span>
                          <ArrowRight />
                        </a>
                      ))}
                      {more.length > 0 && (
                        <details>
                          <summary>待开发 · {more.length} 项</summary>
                          {more
                            .map((t) => t + "（" + scope(t) + "）")
                            .join("　/　")}
                        </details>
                      )}
                    </div>
                  );
                })}
              </section>
            ))}
        </>
      );
    if (page === "notes") {
      const list = lessons.filter(
        (l) => s.stars.includes(l.id) || s.notes[l.id],
      );
      return list.length ? (
        list.map((x) => (
          <a key={x.id} className="card note" href={"#lesson/" + x.id}>
            {s.stars.includes(x.id) && "★ "}
            {x.title}
            <p>{s.notes[x.id]}</p>
          </a>
        ))
      ) : (
        <p>
          还没有收藏或笔记。在<a href="#courses">课程</a>
          中点击收藏，或在文末写笔记。
        </p>
      );
    }
    return <Study page={page} s={s} patch={patch} />;
  }
  const q = search.trim().toLowerCase(),
    hits = q
      ? [
          ...lessons
            .filter((l) =>
              [
                l.title,
                l.definition,
                l.goal,
                l.kind === "case" ? l.solution.join(" ") : l.intro,
                subjects[courseOf(l.id).id],
                s.notes[l.id],
              ]
                .join()
                .toLowerCase()
                .includes(q),
            )
            .map((l) => ["课程 · " + l.title, "#lesson/" + l.id]),
          ...labs
            .filter((l) => l.title.toLowerCase().includes(q))
            .map((l) => ["实验 · " + l.title, "#lab/" + l.id]),
        ]
      : [];
  return (
    <>
      <nav className={open ? "open" : ""}>
        <a className="logo" href="#home">
          <img src="./icon.svg" width="36" />
          知栈 <small>408</small>
        </a>
        {Object.entries(links).map(([k, [name, I]], i) => (
          <div key={k}>
            {[0, 4, 9].includes(i) && (
              <small>
                {i === 0 ? "学习空间" : i === 4 ? "练习与巩固" : "个人管理"}
              </small>
            )}
            <a
              onClick={() => menu(false)}
              className={
                k === page ||
                (k === "courses" && page === "lesson") ||
                (k === "labs" && page === "lab")
                  ? "sel"
                  : ""
              }
              href={"#" + k}
            >
              <I />
              {name}
            </a>
          </div>
        ))}
        <footer>独立学习项目 · 非官方</footer>
      </nav>
      {open && <div className="mask" onClick={() => menu(false)} />}
      <main>
        <header>
          <button aria-label="菜单" className="hamb" onClick={() => menu(true)}>
            <Menu />
          </button>
          <b>{label}</b>
          <div className="search">
            <Search />
            <input
              id="search"
              aria-label="搜索"
              placeholder="搜索课程、实验、笔记　 /"
              value={search}
              onChange={(e) => query(e.target.value)}
            />
            {q && (
              <div className="hits card">
                {hits.length
                  ? hits.map(([title, url]) => (
                      <a
                        className="item"
                        onClick={() => query("")}
                        key={url}
                        href={url}
                      >
                        {title}
                      </a>
                    ))
                  : "没有匹配的已开放内容"}
              </div>
            )}
          </div>
          <button
            aria-label="切换主题"
            onClick={() => patch({ dark: !s.dark })}
          >
            {s.dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <div className="wrap">
          {error && (
            <p role="alert">
              本地数据无法读取或保存。已保留原记录，请及时导出此会话。
            </p>
          )}
          {!["lesson", "home", "practice", "exam", "wrong"].includes(page) && (
            <h1>{label}</h1>
          )}
          <Suspense fallback={<p>加载中…</p>}>{body()}</Suspense>
        </div>
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
get("v1", db)
  .then((d) => {
    let value = d ? restore(d, lessons) : initial;
    try {
      const journal = sessionStorage.getItem("zhizhan408-pending");
      if (journal) value = restore(JSON.parse(journal), lessons);
    } catch {
      /* Fall back to the validated database snapshot */
    }
    root.render(<App start={value} canSave />);
  })
  .catch(() => root.render(<App start={initial} canSave={false} />));
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => console.warn("无法启用离线模式"));
