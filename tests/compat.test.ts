import { describe, it, expect } from 'vitest';
import { Writable } from 'node:stream';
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

describe('signale compatibility layer', () => {
  it('exports Signale class', async () => {
    const mod = await import('../src/compat/signale.js');
    expect(mod.Signale).toBeDefined();
    expect(typeof mod.Signale).toBe('function');
  });

  it('exports default instance', async () => {
    const mod = await import('../src/compat/signale.js');
    expect(mod.default).toBeDefined();
    expect(typeof mod.default.info).toBe('function');
  });

  it('exports all 19 log methods as named exports', async () => {
    const mod = await import('../src/compat/signale.js');
    const methods = [
      'error', 'fatal', 'flair', 'warn', 'success', 'info', 'note',
      'debug', 'pending', 'watch', 'complete', 'start', 'pause',
      'star', 'log', 'awaiting', 'fire', 'like', 'remind',
    ];
    for (const method of methods) {
      expect(typeof (mod as unknown as Record<string, unknown>)[method]).toBe('function');
    }
  });

  it('exports scope function', async () => {
    const mod = await import('../src/compat/signale.js');
    expect(typeof mod.scope).toBe('function');
  });

  it('exports config function', async () => {
    const mod = await import('../src/compat/signale.js');
    expect(typeof mod.config).toBe('function');
  });

  it('exports time and timeEnd functions', async () => {
    const mod = await import('../src/compat/signale.js');
    expect(typeof mod.time).toBe('function');
    expect(typeof mod.timeEnd).toBe('function');
  });

  it('Signale class can be instantiated with options', async () => {
    const { Signale } = await import('../src/compat/signale.js');
    const out = captureStream();
    const s = new Signale({ stream: out.stream });
    s.success('compat test');
    expect(out.lines[0]).toContain('compat test');
  });

  it('scope() returns a scoped logger', async () => {
    const { Signale } = await import('../src/compat/signale.js');
    const out = captureStream();
    const s = new Signale({ stream: out.stream });
    const scoped = s.scope('compat');
    scoped.info('scoped');
    expect(out.lines[0]).toContain('compat');
  });

  it('default instance config method works', async () => {
    const mod = await import('../src/compat/signale.js');
    const result = mod.default.config({ displayBadge: false });
    expect(result).toBe(mod.default);
  });

  it('exports type definitions', async () => {
    const mod = await import('../src/compat/signale.js');
    // Just verify the module loads with all expected exports
    expect(mod.Signale).toBeDefined();
    expect(mod.default).toBeDefined();
  });
});
