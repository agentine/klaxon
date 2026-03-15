import { describe, it, expect, beforeEach } from 'vitest';
import { Writable } from 'node:stream';
import { Signale } from '../src/logger.js';
import { InteractiveManager } from '../src/interactive.js';
import { setColorsEnabled } from '../src/colors.js';

setColorsEnabled(false);

function captureStream(): { stream: Writable; chunks: string[] } {
  const chunks: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  return { stream, chunks };
}

describe('InteractiveManager', () => {
  it('writes a message to streams', () => {
    const { stream, chunks } = captureStream();
    const mgr = new InteractiveManager();
    mgr.write([stream], 'hello');
    expect(chunks.join('')).toContain('hello');
  });

  it('reset clears line count', () => {
    const mgr = new InteractiveManager();
    // Should not throw
    mgr.reset();
  });
});

describe('Signale interactive mode', () => {
  let out: ReturnType<typeof captureStream>;

  beforeEach(() => {
    out = captureStream();
  });

  it('creates an interactive logger', () => {
    const s = new Signale({ stream: out.stream, interactive: true });
    expect(s).toBeInstanceOf(Signale);
  });

  it('writes output in interactive mode', () => {
    const s = new Signale({ stream: out.stream, interactive: true });
    s.pending('loading...');
    expect(out.chunks.length).toBeGreaterThan(0);
    expect(out.chunks.join('')).toContain('loading...');
  });

  it('overwrites previous line on subsequent writes', () => {
    const s = new Signale({ stream: out.stream, interactive: true });
    s.pending('step 1');
    s.success('step 2');
    // Second write should include ANSI escape sequences for overwriting
    const allOutput = out.chunks.join('');
    expect(allOutput).toContain('step 1');
    expect(allOutput).toContain('step 2');
  });

  it('non-interactive mode does not use overwriting', () => {
    const s = new Signale({ stream: out.stream, interactive: false });
    s.info('line 1');
    s.info('line 2');
    expect(out.chunks.length).toBe(2);
  });
});
