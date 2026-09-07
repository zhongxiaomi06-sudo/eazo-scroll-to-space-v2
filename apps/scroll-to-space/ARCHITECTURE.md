# Scroll to Space Architecture

## 模块

- `src/App.tsx`：旅程状态、手势、键盘、音频、完成与分享。
- `src/journey.ts`：进度合并、边界与确定性计算。
- `src/story.ts`：阶段、城市、航点和知识卡。
- `src/PhotoLayers.tsx`、`SceneObjects.tsx`、`SpaceRenderer.tsx`：主题渲染与降级。

## 状态

城市、已看卡片、声音、触觉与进度保存在本地；视觉模式根据减少动态效果和渲染能力降级。宿主分享在用户动作后按需加载。

## Resilience

WebGL/3D 不可用时使用静态路线；音频失败标记 blocked；离线仍显示缓存内容；分享失败回退到剪贴板或本地提示。

## 性能

首屏不加载全部宿主能力；照片图层使用明确尺寸与延迟策略。目标初始 JS 200 KB gzip，超出必须记录。
