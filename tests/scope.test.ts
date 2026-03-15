import { describe, it, expect, beforeEach } from 'vitest';
import { Writable } from 'node:stream';
import { Signale } from '../src/logger.js';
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

describe('Scoped loggers', () => {
  let out: ReturnType<typeof captureStream>;
  let logger: Signale;

  beforeEach(() => {
    out = captureStream();
    logger = new Signale({ stream: out.stream });
  });

  it('creates a scoped logger with scope()', () => {
    const scoped = logger.scope('app');
    scoped.info('scoped message');
    expect(out.lines[0]).toContain('app');
    expect(out.lines[0]).toContain('scoped message');
  });

  it('supports multiple scope labels', () => {
    const scoped = logger.scope('app', 'db');
    scoped.info('test');
    expect(out.lines[0]).toContain('app');
    expect(out.lines[0]).toContain('db');
  });

  it('nests scopes', () => {
    const level1 = logger.scope('app');
    const level2 = level1.scope('db');
    level2.info('nested');
    expect(out.lines[0]).toContain('app');
    expect(out.lines[0]).toContain('db');
    expect(out.lines[0]).toContain('nested');
  });

  it('unscope removes scopes', () => {
    const scoped = logger.scope('app');
    const unscoped = scoped.unscope();
    unscoped.info('no scope');
    expect(out.lines[0]).not.toContain('[app]');
  });

  it('scope via constructor option (string)', () => {
    const s = new Signale({ stream: out.stream, scope: 'module' });
    s.info('test');
    expect(out.lines[0]).toContain('module');
  });

  it('scope via constructor option (array)', () => {
    const s = new Signale({ stream: out.stream, scope: ['a', 'b'] });
    s.info('test');
    expect(out.lines[0]).toContain('a');
    expect(out.lines[0]).toContain('b');
  });

  it('scoped logger retains parent config', () => {
    logger.config({ displayBadge: false });
    const scoped = logger.scope('test');
    scoped.success('msg');
    expect(out.lines[0]).not.toContain('✔');
  });

  it('scoped logger retains parent log level', () => {
    const s = new Signale({ stream: out.stream, logLevel: 'error' });
    const scoped = s.scope('test');
    scoped.info('filtered');
    expect(out.lines.length).toBe(0);
  });

  it('scope is not visible when displayScope is false', () => {
    logger.config({ displayScope: false });
    const scoped = logger.scope('hidden');
    scoped.info('test');
    expect(out.lines[0]).not.toContain('[hidden]');
  });

  it('scoped logger has all 19 methods', () => {
    const scoped = logger.scope('test');
    const methods = [
      'error', 'fatal', 'flair', 'warn', 'success', 'info', 'note',
      'debug', 'pending', 'watch', 'complete', 'start', 'pause',
      'star', 'log', 'awaiting', 'fire', 'like', 'remind',
    ];
    for (const method of methods) {
      expect(typeof (scoped as unknown as Record<string, unknown>)[method]).toBe('function');
    }
  });
});
