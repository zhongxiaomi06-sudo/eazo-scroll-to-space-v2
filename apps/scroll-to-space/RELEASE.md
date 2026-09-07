# Scroll to Space Release

## 当前阶段

`BUILDING`；仓库不发布。

## 已批准与未批准

本轮九项目改造方向已确认；最终视觉、真实 iPhone 两轮和 `READY_FOR_EAZO` 未批准。

## Handoff

源码、构建、七文档、自动化/视觉证据、摄影与 manifest、权利台账、skill `narrate-space-scale`、已知 blocker 和回滚 SHA。

## Blockers

- iPhone 17 / iOS 26.6 两轮完整旅程。
- Owner 基于真实截图/视频的审美签字。
- 分层媒体递归 manifest、压缩和权利复核。
- SDK 安全升级、bundle/source map、Eazo 宿主分享验收。

## Rollback

失败时回到上一可验证 Git SHA；3D/宿主能力故障时保持静态路线和 Web 分享 fallback，不发布部分体验。

## 2026-09-07 QA 修改

- Eazo Link：<https://project-00973509.eazo.dev>。
- 本地工程已满足：默认 `en-US`、默认地点 `Washington, D.C.`，不再使用北京；城市图为 1408×768，主升空图为 1536×2304。
- 待发布验证：旧线上版本仍出现中文/北京/模糊图时，应重新部署当前 bundle 后再复测，不能把本地修复写成线上通过。
