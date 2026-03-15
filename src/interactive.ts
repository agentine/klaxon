import type { Writable } from 'node:stream';

/**
 * Manages interactive mode — overwrites the previous log line.
 */
export class InteractiveManager {
  private _lastLineCount = 0;

  /**
   * Clear previously written interactive lines and write new content.
   */
  write(streams: Writable[], message: string): void {
    const lines = message.split('\n');
    for (const stream of streams) {
      // Move cursor up and clear each previous line
      if (this._lastLineCount > 0 && isTTY(stream)) {
        stream.write(`\x1b[${this._lastLineCount}A`);
        for (let i = 0; i < this._lastLineCount; i++) {
          stream.write('\x1b[2K');
          if (i < this._lastLineCount - 1) {
            stream.write('\x1b[1B');
          }
        }
        stream.write(`\x1b[${this._lastLineCount - 1}A`);
      }
      stream.write(message + '\n');
    }
    this._lastLineCount = lines.length;
  }

  reset(): void {
    this._lastLineCount = 0;
  }
}

function isTTY(stream: Writable): boolean {
  return 'isTTY' in stream && (stream as NodeJS.WriteStream).isTTY === true;
}
