import type { Writable } from 'node:stream';
import {
  LOG_LEVELS,
  type SignaleOptions,
  type SignaleConfig,
  type LogType,
  type LogLevel,
  type CommandType,
} from './types.js';
import { defaultTypes } from './defaults.js';
import { applyColor, underline as underlineFn, grey } from './colors.js';
import { formatScope } from './scope.js';
import { TimerStore } from './timer.js';
import { InteractiveManager } from './interactive.js';
import { writeToStreams } from './stream.js';
import { loadFileConfig, mergeConfig } from './config.js';

const DEFAULT_CONFIG: SignaleConfig = {
  displayBadge: true,
  displayTimestamp: false,
  displayLabel: true,
  displayScope: true,
  displayFilename: false,
  displayDate: false,
  underlineLabel: false,
  underlineMessage: false,
  underlinePrefix: false,
  underlineSuffix: false,
  uppercaseLabel: false,
};

/**
 * The core Signale logger class.
 *
 * Compatible with the signale public API: constructor options, 19 built-in
 * log methods, scoping, timers, interactive mode, config, and secrets.
 */
export class Signale<T extends string = CommandType> {
  private _types: Record<string, LogType>;
  private _config: SignaleConfig;
  private _disabled: boolean;
  private _interactive: boolean;
  private _logLevel: number;
  private _scopes: string[];
  private _stream: Writable[];
  private _secrets: (string | number)[];
  private _timers: TimerStore;
  private _interactiveManager: InteractiveManager;

  constructor(options?: SignaleOptions<T>) {
    const opts = options ?? {};

    // Build type map: start with defaults, overlay custom types
    this._types = { ...defaultTypes };
    if (opts.types) {
      for (const [name, override] of Object.entries(opts.types) as [string, Partial<LogType>][]) {
        const base = this._types[name];
        if (base) {
          this._types[name] = { ...base, ...override };
        } else {
          this._types[name] = {
            badge: override.badge ?? '',
            color: override.color ?? '',
            label: override.label ?? name,
            logLevel: override.logLevel ?? 'info',
            stream: override.stream,
          };
        }
      }
    }

    // Load file-based config, then apply constructor config on top
    let config = { ...DEFAULT_CONFIG };
    const fileConfig = loadFileConfig();
    if (fileConfig) {
      config = mergeConfig(config, fileConfig);
      // Merge file-based custom types
      if (fileConfig.types) {
        for (const [name, override] of Object.entries(fileConfig.types)) {
          const base = this._types[name];
          if (base) {
            this._types[name] = { ...base, ...override };
          } else {
            this._types[name] = {
              badge: override.badge ?? '',
              color: override.color ?? '',
              label: override.label ?? name,
              logLevel: override.logLevel ?? 'info',
              stream: override.stream,
            };
          }
        }
      }
    }
    if (opts.config) {
      config = { ...config, ...opts.config };
    }
    this._config = config;

    this._disabled = opts.disabled ?? false;
    this._interactive = opts.interactive ?? false;
    this._logLevel = LOG_LEVELS[opts.logLevel ?? 'info'];
    this._scopes = normalizeScope(opts.scope);
    this._stream = normalizeStream(opts.stream);
    this._secrets = opts.secrets ?? [];
    this._timers = new TimerStore();
    this._interactiveManager = new InteractiveManager();

    // Generate log methods for each type
    this._createLogMethods();
  }

  /**
   * Create a new scoped instance.
   */
  scope(...names: string[]): Signale<T> {
    const child = new Signale<T>({
      config: { ...this._config },
      disabled: this._disabled,
      interactive: this._interactive,
      logLevel: levelName(this._logLevel),
      scope: [...this._scopes, ...names],
      stream: this._stream,
      secrets: [...this._secrets],
    } as SignaleOptions<T>);
    // Preserve custom types from parent
    child._types = { ...this._types };
    child._createLogMethods();
    return child;
  }

  /**
   * Return a clone without any scope.
   */
  unscope(): Signale<T> {
    const child = new Signale<T>({
      config: { ...this._config },
      disabled: this._disabled,
      interactive: this._interactive,
      logLevel: levelName(this._logLevel),
      stream: this._stream,
      secrets: [...this._secrets],
    } as SignaleOptions<T>);
    child._types = { ...this._types };
    child._createLogMethods();
    return child;
  }

  /**
   * Update display configuration.
   */
  config(conf: SignaleConfig): this {
    this._config = { ...this._config, ...conf };
    return this;
  }

  /**
   * Enable the logger.
   */
  enable(): this {
    this._disabled = false;
    return this;
  }

  /**
   * Disable the logger.
   */
  disable(): this {
    this._disabled = true;
    return this;
  }

  /**
   * Check if the logger is enabled.
   */
  isEnabled(): boolean {
    return !this._disabled;
  }

  /**
   * Add secrets to filter from output.
   */
  addSecrets(secrets: (string | number)[]): this {
    this._secrets = [...this._secrets, ...secrets];
    return this;
  }

  /**
   * Clear all secrets.
   */
  clearSecrets(): this {
    this._secrets = [];
    return this;
  }

  /**
   * Start a named timer.
   */
  time(label?: string): string {
    const name = this._timers.start(label);
    this._log('start', `${name}`);
    return name;
  }

  /**
   * End a named timer and log elapsed time.
   */
  timeEnd(label?: string): { label: string; elapsed: number } | undefined {
    const result = this._timers.end(label);
    if (result) {
      this._log('complete', `${result.label}`, [`${result.elapsed.toFixed(0)}ms`]);
      return result;
    }
    return undefined;
  }

  /**
   * Core logging method.
   */
  private _log(typeName: string, ...args: unknown[]): void {
    if (this._disabled) return;

    const logType = this._types[typeName];
    if (!logType) return;

    const typeLevel = LOG_LEVELS[logType.logLevel] ?? 1;
    if (typeLevel < this._logLevel) return;

    const parts: string[] = [];

    // Scope
    if (this._config.displayScope && this._scopes.length > 0) {
      const scopeStr = formatScope(this._scopes);
      parts.push(this._config.underlinePrefix ? underlineFn(scopeStr) : scopeStr);
    }

    // Timestamp
    if (this._config.displayTimestamp || this._config.displayDate) {
      const now = new Date();
      let ts = '';
      if (this._config.displayDate) {
        ts += now.toLocaleDateString();
        if (this._config.displayTimestamp) ts += ' ';
      }
      if (this._config.displayTimestamp) {
        ts += now.toLocaleTimeString();
      }
      parts.push(grey(ts));
    }

    // Badge
    if (this._config.displayBadge && logType.badge) {
      parts.push(logType.color ? applyColor(logType.color, logType.badge) : logType.badge);
    }

    // Label
    if (this._config.displayLabel && logType.label) {
      let label = this._config.uppercaseLabel ? logType.label.toUpperCase() : logType.label;
      if (logType.color) label = applyColor(logType.color, label);
      if (this._config.underlineLabel) label = underlineFn(label);
      parts.push(label);
    }

    // Message
    const msgParts = args.map(a => {
      if (typeof a === 'string') return a;
      if (a instanceof Error) return a.stack ?? a.message;
      if (Array.isArray(a)) return a.join(' ');
      try {
        return String(a);
      } catch {
        return '[Object]';
      }
    });

    let msg = msgParts.join(' ');
    if (this._config.underlineMessage) msg = underlineFn(msg);

    parts.push(msg);

    // Filename
    if (this._config.displayFilename) {
      const filename = getCallerFile();
      if (filename) parts.push(grey(filename));
    }

    let line = parts.filter(Boolean).join(' ');

    // Filter secrets
    if (this._secrets.length > 0) {
      for (const secret of this._secrets) {
        const s = String(secret);
        if (s) {
          line = line.split(s).join('[secure]');
        }
      }
    }

    // Determine output streams
    const streams = logType.stream ?? this._stream;

    if (this._interactive) {
      this._interactiveManager.write(streams, line);
    } else {
      writeToStreams(streams, line);
    }
  }

  /**
   * Dynamically creates methods for each log type.
   */
  private _createLogMethods(): void {
    for (const name of Object.keys(this._types)) {
      if (!(name in this) || name === 'log') {
        (this as unknown as Record<string, unknown>)[name] = (...args: unknown[]) => {
          this._log(name, ...args);
        };
      }
    }
    // Always ensure 'log' is set even though it's a type name
    (this as unknown as Record<string, unknown>)['log'] = (...args: unknown[]) => {
      this._log('log', ...args);
    };
  }
}

// Declare dynamic methods on the class for TypeScript
export interface Signale<T extends string = CommandType> {
  error(...args: unknown[]): void;
  fatal(...args: unknown[]): void;
  flair(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  success(...args: unknown[]): void;
  info(...args: unknown[]): void;
  note(...args: unknown[]): void;
  debug(...args: unknown[]): void;
  pending(...args: unknown[]): void;
  watch(...args: unknown[]): void;
  complete(...args: unknown[]): void;
  start(...args: unknown[]): void;
  pause(...args: unknown[]): void;
  star(...args: unknown[]): void;
  log(...args: unknown[]): void;
  awaiting(...args: unknown[]): void;
  fire(...args: unknown[]): void;
  like(...args: unknown[]): void;
  remind(...args: unknown[]): void;
}

function normalizeScope(scope: string | string[] | undefined): string[] {
  if (!scope) return [];
  return Array.isArray(scope) ? scope : [scope];
}

function normalizeStream(stream: Writable | Writable[] | undefined): Writable[] {
  if (!stream) return [process.stderr];
  return Array.isArray(stream) ? stream : [stream];
}

function levelName(n: number): LogLevel {
  for (const [name, val] of Object.entries(LOG_LEVELS)) {
    if (val === n) return name as LogLevel;
  }
  return 'info';
}

function getCallerFile(): string | undefined {
  const oldPrepare = Error.prepareStackTrace;
  try {
    Error.prepareStackTrace = (_, stack) => stack;
    const err = new Error();
    const stack = err.stack as unknown as NodeJS.CallSite[];
    // Walk up the stack to find the first call outside logger.ts
    for (let i = 0; i < stack.length; i++) {
      const file = stack[i]?.getFileName();
      if (file && !file.includes('logger') && !file.includes('node:')) {
        const parts = file.split('/');
        return parts[parts.length - 1];
      }
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    Error.prepareStackTrace = oldPrepare;
  }
}
