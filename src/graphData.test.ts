import { describe, it, expect } from "vitest";
import { buildNetwork, bridges, dependencies } from "./graphData";
import type { Course, Lesson } from "./model";

const ids = [
  ...new Set([...dependencies.flat(), ...bridges.flatMap(([a, b]) => [a, b])]),
];
const fixture: Course = {
  id: "ds",
  chapters: [],
  labs: [],
  lessons: ids.map((id) => ({ id, related: [] }) as unknown as Lesson),
};
const graph = buildNetwork([fixture]);

describe("学习路径", () => {
  it("先修关系无环，先修内容只列一次且在目标之前", () => {
    for (const id of ids) {
      const path = graph.path(id).map((n) => n.id);
      expect(path.at(-1)).toBe(id);
      expect(new Set(path).size).toBe(path.length);
      for (const [a, b] of dependencies)
        if (path.includes(b)) {
          expect(path).toContain(a);
          expect(path.indexOf(a)).toBeLessThan(path.indexOf(b));
        }
    }
  });
  it("跨科目关联可双向探索，类比不会误加为先修要求", () => {
    for (const [a, b, why] of bridges) {
      expect(graph.nearby(a).notes.get(b)).toBe(why);
      expect(graph.nearby(b).notes.get(a)).toBe(why);
    }
    expect(graph.path("os-replace").map((n) => n.id)).toEqual([
      "co-base",
      "os-page",
      "os-replace",
    ]);
    expect(graph.nearby("os-replace").other.map((n) => n.id)).toContain(
      "co-cache",
    );
  });
  it("过滤未开课的节点和连接，去除重复关系", () => {
    const pair = fixture.lessons
      .filter((n) => n.id === "ds-tree" || n.id === "os-dir")
      .map((n) => ({ ...n, related: ["ds-tree", "os-dir", "missing"] }));
    const subset = buildNetwork([{ ...fixture, lessons: pair }]).nearby(
      "os-dir",
    );
    expect(subset.before.map((n) => n.id)).toEqual(["ds-tree"]);
    expect(subset.other).toHaveLength(0);
    expect(subset.notes.size).toBe(1);
  });
});
