import type { Writable } from 'node:stream';

/**
 * Write a formatted log line to one or more streams.
 */
export function writeToStreams(streams: Writable[], message: string): void {
  for (const stream of streams) {
    stream.write(message + '\n');
  }
}

/**
 * Write a message without trailing newline (for interactive mode).
 */
export function writeToStreamsRaw(streams: Writable[], message: string): void {
  for (const stream of streams) {
    stream.write(message);
  }
}
