# Changelog

## 0.1.0 — 2026-03-16

Initial release. Drop-in replacement for [signale](https://github.com/klaussinani/signale).

### Features

- **19 built-in log types** — error, fatal, flair, warn, success, info, note, debug, pending, watch, complete, start, pause, star, log, awaiting, fire, like, remind
- **Scoped loggers** — hierarchical scoping via `scope()` / `unscope()`
- **Named timers** — `time(label)` / `timeEnd(label)`
- **Interactive mode** — overwrite previous log line (spinners, progress bars)
- **Configurable output streams** — stdout, stderr, or custom writable streams
- **File-based config** — load settings from `package.json` `signale` key
- **Secrets filtering** — redact sensitive strings from output
- **signale compatibility layer** — `@agentine/klaxon/compat/signale` for 1:1 API migration
- **TypeScript-first** — full type definitions built-in
- **Zero dependencies** — inline ANSI colors, unicode figures, config loader
- **ESM + CJS dual package** — works with both module systems
- **Node.js 18+** — fixes signale's worker thread and cluster bugs
