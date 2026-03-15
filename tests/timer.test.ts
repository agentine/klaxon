import { describe, it, expect, beforeEach } from 'vitest';
import { Writable } from 'node:stream';
import { Signale } from '../src/logger.js';
import { TimerStore } from '../src/timer.js';
import { setColorsEnabled } from '../src/colors.js';

setColorsEnabled(false);

function captureStream(): { stream: Writable; lines: string[] } {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(chunk.toString());
      callback();
    },
  });
  return { stream, lines };
}

describe('TimerStore', () => {
  let store: TimerStore;

  beforeEach(() => {
    store = new TimerStore();
  });

  it('starts a named timer and returns label', () => {
    const label = store.start('test');
    expect(label).toBe('test');
  });

  it('auto-generates label if none given', () => {
    const label = store.start();
    expect(label).toBe('timer_0');
  });

  it('increments auto-generated labels', () => {
    const l1 = store.start();
    const l2 = store.start();
    expect(l1).toBe('timer_0');
    expect(l2).toBe('timer_1');
  });

  it('ends a timer and returns elapsed time', () => {
    store.start('test');
    const result = store.end('test');
    expect(result).toBeDefined();
    expect(result!.label).toBe('test');
    expect(result!.elapsed).toBeGreaterThanOrEqual(0);
  });

  it('returns undefined for unknown timer', () => {
    const result = store.end('nonexistent');
    expect(result).toBeUndefined();
  });

  it('removes timer after end', () => {
    store.start('test');
    store.end('test');
    const result = store.end('test');
    expect(result).toBeUndefined();
  });
});

describe('Signale timers', () => {
  let out: ReturnType<typeof captureStream>;
  let logger: Signale;

  beforeEach(() => {
    out = captureStream();
    logger = new Signale({ stream: out.stream });
  });

  it('time() logs a start message', () => {
    logger.time('build');
    expect(out.lines.length).toBe(1);
    expect(out.lines[0]).toContain('build');
  });

  it('time() returns the label', () => {
    const label = logger.time('build');
    expect(label).toBe('build');
  });

  it('timeEnd() logs elapsed time', () => {
    logger.time('build');
    const result = logger.timeEnd('build');
    expect(result).toBeDefined();
    expect(out.lines.length).toBe(2);
    expect(out.lines[1]).toContain('ms');
  });

  it('timeEnd() returns undefined for unknown timer', () => {
    const result = logger.timeEnd('unknown');
    expect(result).toBeUndefined();
  });

  it('auto-generates timer labels', () => {
    const label = logger.time();
    expect(label).toBe('timer_0');
  });

  it('scoped loggers have independent timers', () => {
    const scoped = logger.scope('test');
    logger.time('shared');
    const result = scoped.timeEnd('shared');
    expect(result).toBeUndefined();
  });
});
