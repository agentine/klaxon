import { describe, it, expect } from 'vitest';
import { Writable } from 'node:stream';
import { writeToStreams, writeToStreamsRaw } from '../src/stream.js';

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

describe('writeToStreams', () => {
  it('writes message with newline', () => {
    const { stream, chunks } = captureStream();
    writeToStreams([stream], 'hello');
    expect(chunks[0]).toBe('hello\n');
  });

  it('writes to multiple streams', () => {
    const s1 = captureStream();
    const s2 = captureStream();
    writeToStreams([s1.stream, s2.stream], 'test');
    expect(s1.chunks[0]).toBe('test\n');
    expect(s2.chunks[0]).toBe('test\n');
  });
});

describe('writeToStreamsRaw', () => {
  it('writes message without newline', () => {
    const { stream, chunks } = captureStream();
    writeToStreamsRaw([stream], 'hello');
    expect(chunks[0]).toBe('hello');
  });

  it('writes to multiple streams', () => {
    const s1 = captureStream();
    const s2 = captureStream();
    writeToStreamsRaw([s1.stream, s2.stream], 'raw');
    expect(s1.chunks[0]).toBe('raw');
    expect(s2.chunks[0]).toBe('raw');
  });
});
