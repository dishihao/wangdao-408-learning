import { scope } from "./src/scope.ts";
import { written } from "./src/writtenBank.ts";
import { courses } from "./src/catalog.ts";
import { subjects } from "./src/practiceCore.ts";
import { writeFileSync } from "node:fs";
const stages = [
  "尚未开发",
  "正在开发",
  "内容已完成",
  "待知识审查",
  "待功能测试",
  "已通过验收",
];
let report =
  "# 课程覆盖清单\n\n阶段顺序为 " +
  stages.join(" → ") +
  "。开放课处于待知识审查阶段。每个主题只计一次，实验按可选择的独立入口统计。\n";
for (const c of courses) {
  const topics = c.chapters.flatMap((x) => x.topics),
    q = c.lessons.flatMap((x) => x.quiz);
  const title = [
    subjects[c.id],
    c.lessons.length + "/" + topics.length,
    ((100 * c.lessons.length) / topics.length).toFixed(1) + "%",
    c.lessons.filter((l) => l.kind === "case").length + " 节案例短课",
    c.labs.length + " 个实验入口",
    q.length + " 道单选",
  ].join(" · ");
  console.log(
    title,
    c.labs.map((x) => x.id).filter((x) => encodeURIComponent(x) !== x),
  );
  report += "\n## " + title + "\n";
  for (const [j, ch] of c.chapters.entries()) {
    report += "\n### " + (j + 1) + " " + ch.title + "\n\n";
    for (const t of ch.topics) {
      const l = c.lessons.find((x) => x.title === t && x.chapter === j + 1);
      report +=
        "- " +
        scope(t) +
        " · " +
        (l
          ? "[" +
            (l.kind === "case" ? "案例短课 · " : "详解课 · ") +
            stages[3] +
            "] " +
            t +
            " (" +
            l.id +
            ")，" +
            l.quiz.length +
            " 题。" +
            c.labs
              .filter((x) => x.lesson === l.id)
              .map((x) => x.title)
              .join(" / ")
          : "[" + stages[0] + "] " + t) +
        "\n";
    }
  }
}
report +=
  "\n## 综合应用（独立计数）\n\n" +
  written
    .map(
      (w) => "- " + w.id + " · " + w.kind + " · " + w.lesson + " · " + w.review,
    )
    .join("\n") +
  "\n";
writeFileSync("CURRICULUM.md", report);
