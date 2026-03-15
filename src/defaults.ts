import type { LogType, CommandType } from './types.js';

/**
 * All 19 built-in signale-compatible log type definitions.
 */
export const defaultTypes: Record<CommandType, LogType> = {
  error: {
    badge: '✖',
    color: 'red',
    label: 'error',
    logLevel: 'error',
  },
  fatal: {
    badge: '✖',
    color: 'red',
    label: 'fatal',
    logLevel: 'error',
  },
  flair: {
    badge: '🎉',
    color: 'magenta',
    label: 'flair',
    logLevel: 'info',
  },
  warn: {
    badge: '⚠',
    color: 'yellow',
    label: 'warn',
    logLevel: 'warn',
  },
  success: {
    badge: '✔',
    color: 'green',
    label: 'success',
    logLevel: 'info',
  },
  info: {
    badge: 'ℹ',
    color: 'blue',
    label: 'info',
    logLevel: 'info',
  },
  note: {
    badge: '●',
    color: 'blue',
    label: 'note',
    logLevel: 'info',
  },
  debug: {
    badge: '🐛',
    color: 'red',
    label: 'debug',
    logLevel: 'debug',
  },
  pending: {
    badge: '◒',
    color: 'magenta',
    label: 'pending',
    logLevel: 'info',
  },
  watch: {
    badge: '👀',
    color: 'yellow',
    label: 'watch',
    logLevel: 'info',
  },
  complete: {
    badge: '☑',
    color: 'cyan',
    label: 'complete',
    logLevel: 'info',
  },
  start: {
    badge: '▶',
    color: 'green',
    label: 'start',
    logLevel: 'info',
  },
  pause: {
    badge: '⏸',
    color: 'yellow',
    label: 'pause',
    logLevel: 'info',
  },
  star: {
    badge: '★',
    color: 'yellow',
    label: 'star',
    logLevel: 'info',
  },
  log: {
    badge: '',
    color: '',
    label: '',
    logLevel: 'info',
  },
  awaiting: {
    badge: '…',
    color: 'blue',
    label: 'awaiting',
    logLevel: 'info',
  },
  fire: {
    badge: '🔥',
    color: 'red',
    label: 'fire',
    logLevel: 'info',
  },
  like: {
    badge: '♥',
    color: 'magenta',
    label: 'like',
    logLevel: 'info',
  },
  remind: {
    badge: '🔔',
    color: 'yellow',
    label: 'remind',
    logLevel: 'info',
  },
};
