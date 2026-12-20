# 接手说明

先读 PROGRESS.md、ROADMAP.md、CURRICULUM.md 和 TEST_REPORT.md。检查 git status，保留他人改动。只在本项目工作。不得提交教材、个人数据、凭证、构建产物或浏览器缓存。没有站点公开授权时保留私有设置，勿启用 Pages。

沿用 src/model.ts 数据契约和不可变 ID。新课在 src/catalog.ts 合并，在 src/graphData.ts 添加有教学意义的边。题目和练习记录依赖现有 ID，改答案须同时考虑旧备份迁移。

每批运行 npm run inventory、npm run lint、npm test、npm run build、npm run portable 和 npm run e2e。维护 PROGRESS.md、测试报告和已知问题。按功能提交，未执行的检查保留待办。内容验收须独立解题并复核公式与动画。
