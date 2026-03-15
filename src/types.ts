import type { Writable } from 'node:stream';

/**
 * Log level names, ordered by severity.
 */
export type LogLevel = 'debug' | 'info' | 'timer' | 'warn' | 'error';

/**
 * Numeric log level values — lower is more verbose.
 */
export const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  timer: 2,
  warn: 3,
  error: 4,
};

/**
 * Definition for a single log type (e.g. "success", "error", "warn").
 */
export interface LogType {
  badge: string;
  color: string;
  label: string;
  logLevel: LogLevel;
  stream?: Writable[];
}

/**
 * All 19 built-in command type names.
 */
export type CommandType =
  | 'error'
  | 'fatal'
  | 'flair'
  | 'warn'
  | 'success'
  | 'info'
  | 'note'
  | 'debug'
  | 'pending'
  | 'watch'
  | 'complete'
  | 'start'
  | 'pause'
  | 'star'
  | 'log'
  | 'awaiting'
  | 'fire'
  | 'like'
  | 'remind';

/**
 * Options for constructing a Signale instance.
 */
export interface SignaleOptions<T extends string = CommandType> {
  /** Whether this instance operates in interactive (line-overwrite) mode. */
  interactive?: boolean;
  /** Configuration for log behavior. */
  config?: SignaleConfig;
  /** Whether logging is globally disabled. */
  disabled?: boolean;
  /** Custom or overridden log types. */
  types?: Partial<Record<T, Partial<LogType>>>;
  /** Minimum log level to display. */
  logLevel?: LogLevel;
  /** Scope labels for this instance. */
  scope?: string | string[];
  /** Writable streams for output (defaults to process.stdout/stderr). */
  stream?: Writable | Writable[];
  /** Secrets to be filtered from output (e.g. API keys). */
  secrets?: (string | number)[];
}

/**
 * Display configuration.
 */
export interface SignaleConfig {
  /** Show the type badge (emoji/symbol). */
  displayBadge?: boolean;
  /** Show the timestamp. */
  displayTimestamp?: boolean;
  /** Show the type label. */
  displayLabel?: boolean;
  /** Show the scope prefix. */
  displayScope?: boolean;
  /** Show the filename of the calling module. */
  displayFilename?: boolean;
  /** Show the date in the timestamp. */
  displayDate?: boolean;
  /** Underline the type label. */
  underlineLabel?: boolean;
  /** Underline the message. */
  underlineMessage?: boolean;
  /** Underline the prefix. */
  underlinePrefix?: boolean;
  /** Underline the suffix. */
  underlineSuffix?: boolean;
  /** Use uppercase labels. */
  uppercaseLabel?: boolean;
}
