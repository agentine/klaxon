/**
 * signale compatibility layer.
 *
 * Drop-in replacement: change import from 'signale' to '@agentine/klaxon/compat/signale'
 * with zero code changes.
 */
import { Signale as KlaxonSignale } from '../logger.js';

export { Signale } from '../logger.js';
export type { SignaleOptions, SignaleConfig, CommandType, LogType, LogLevel } from '../types.js';

/**
 * Default signale instance — mirrors `const signale = require('signale')`.
 */
const signale = new KlaxonSignale();

export default signale;

// Re-export all 19 log methods as top-level named functions
export const error = signale.error.bind(signale);
export const fatal = signale.fatal.bind(signale);
export const flair = signale.flair.bind(signale);
export const warn = signale.warn.bind(signale);
export const success = signale.success.bind(signale);
export const info = signale.info.bind(signale);
export const note = signale.note.bind(signale);
export const debug = signale.debug.bind(signale);
export const pending = signale.pending.bind(signale);
export const watch = signale.watch.bind(signale);
export const complete = signale.complete.bind(signale);
export const start = signale.start.bind(signale);
export const pause = signale.pause.bind(signale);
export const star = signale.star.bind(signale);
export const log = signale.log.bind(signale);
export const awaiting = signale.awaiting.bind(signale);
export const fire = signale.fire.bind(signale);
export const like = signale.like.bind(signale);
export const remind = signale.remind.bind(signale);

// Re-export scope, config, time, timeEnd
export const scope = signale.scope.bind(signale);
export const config = signale.config.bind(signale);
export const time = signale.time.bind(signale);
export const timeEnd = signale.timeEnd.bind(signale);
