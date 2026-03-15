# klaxon — Drop-in Replacement for signale

## Overview

**Replaces:** [signale](https://github.com/klaussinani/signale) (~2.26M weekly npm downloads, 9.2k GitHub stars, 1,115 dependents, single maintainer, last release v1.4.0 in Feb 2019 — 7 years unmaintained)

**Package:** `@agentine/klaxon`

**Why:** signale is a highly configurable console logger used by 1,115 npm packages. It has been unmaintained for 7 years — no releases, no merged PRs. 21 open issues (including ESM support, broken worker threads, TypeScript types not published), 11 unmerged PRs. The only fork (@cabinjs/signale) has 2 downloads/week and is even older (v2.0.0 from 2018). No viable drop-in replacement exists. Dependents include popular tools and frameworks.

## Architecture

### Core Components

1. **Logger Core** — Main `Signale` class providing the 19 built-in log types (error, fatal, flair, warn, success, info, note, debug, pending, watch, complete, start, pause, star, log, awaiting, fire, like, remind)
2. **Type System** — Configurable log types with badge (emoji/symbol), color, label, and log level
3. **Scope System** — Hierarchical scoped loggers with prefix display
4. **Timer System** — Named timers with `time(label)` / `timeEnd(label)`
5. **Interactive Mode** — Overwrite previous log line (for spinners/progress)
6. **Stream Support** — Configurable output streams (stdout, stderr, file streams)
7. **Config Loader** — File-based configuration via `package.json` (`signale` key) or `signale.config.js`
8. **Compatibility Layer** — `klaxon/compat/signale` module mapping signale API 1:1

### Key Design Decisions

- **Zero dependencies** — Inline ANSI color support (no chalk/picocolors), inline figure symbols (no figures), inline config loading (no pkg-conf)
- **TypeScript-first** — Full type definitions built-in, generic types for custom loggers
- **ESM + CJS dual package** — `exports` field with both entry points
- **Node.js 18+** — Modern baseline, enables `node:` prefix imports
- **signale API compatibility** — Constructor, methods, options, scoping, interactive mode all match signale's public API
- **Worker thread support** — Fix known signale bug with worker_threads and cluster modules

### Compatibility Layer

`klaxon/compat/signale` exports:
- Default `Signale` class matching signale's constructor and instance API
- Named export `Signale` class
- All 19 default log methods
- `scope()`, `config()`, `time()`, `timeEnd()` methods
- `interactive` option support
- File-based config loading from `package.json` signale key

## Deliverables

1. Core logger engine with built-in types
2. Scoped loggers and configuration
3. Timer and interactive mode
4. signale compatibility layer
5. Full test suite (>90% coverage)
6. TypeScript declarations
7. ESM + CJS dual package build
8. README with migration guide from signale

## File Structure

```
src/
  index.ts          # Main entry, exports Signale class
  types.ts          # Type definitions and interfaces
  logger.ts         # Core logging engine
  defaults.ts       # 19 built-in log type definitions
  scope.ts          # Scoped logger support
  timer.ts          # Timer system
  interactive.ts    # Interactive mode (line overwriting)
  stream.ts         # Stream management
  colors.ts         # Inline ANSI color support
  figures.ts        # Inline unicode symbols
  config.ts         # File-based config loader
  compat/
    signale.ts      # signale API compatibility layer
test/
  logger.test.ts
  scope.test.ts
  timer.test.ts
  interactive.test.ts
  compat.test.ts
```
