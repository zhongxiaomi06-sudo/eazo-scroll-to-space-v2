# Scroll to Space Testing

## 自动化

`src/journey.test.ts` 覆盖高度/进度、遥测、卡片与输入合并。`tests/e2e/project.spec.ts` 覆盖选城和开始；最终矩阵需覆盖 End 到完成、Roll again、声音持久化、离线与静态路线。

## 视口

Chromium 320×568、390×844、1440×1000；WebKit 390×844；另测手机横屏、减少动态效果和无 Hover 操作。

## 已验证证据

2026-09-04：目标范围 TypeScript 通过。既有模拟安全区与入口记录只作历史参考；本轮最终实跑结果待补。

## Mobile run 1 / 2

均待执行：iPhone 17、iOS 26.6，记录浏览器/Eazo、viewport/orientation、Git SHA、manifest hash、完整两分钟旅程、截图/视频与缺陷。

## 缺口

低端 GPU、真实浏览器栏、宿主分享、音频中断恢复、包体与真机两轮尚未完成。

## 2026-09-04 自动化记录

目标范围 lint/typecheck/build 通过；13 个测试文件共 131 项通过；九应用 Chromium/WebKit 五视口矩阵 45/45 通过。390×844 截图：`test-results/visual-nine/scroll-to-space-390x844.png`。两轮真实 iPhone 与 Owner 签字仍阻塞。
