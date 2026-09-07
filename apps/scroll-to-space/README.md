# Scroll to Space

从 Washington, D.C. 地面一路上升至 408 km，通过五个大气章节和有来源的发现卡理解尺度。

## Project contract

- Package: `@eazo/scroll-to-space`
- Local URL: <http://127.0.0.1:5102>
- Runtime: React + TypeScript + Vite
- Locale: English (`en-US`)
- E2E: `tests/e2e/project.spec.ts`

## Commands

```bash
pnpm --filter @eazo/scroll-to-space dev --host 127.0.0.1
pnpm --filter @eazo/scroll-to-space typecheck
pnpm --filter @eazo/scroll-to-space build
pnpm exec playwright test --project=space-chromium-mobile
```

No GPS is required. WebGL, sound, haptics and Eazo sharing have browser-safe fallbacks. See
Physical-device and host-acceptance gates are tracked in [Testing](./TESTING.md) and [Release](./RELEASE.md).

## Project documents

- [Product](./PRODUCT.md) · [Design](./DESIGN.md) · [Content](./CONTENT.md)
- [Architecture](./ARCHITECTURE.md) · [Testing](./TESTING.md) · [Release](./RELEASE.md)
