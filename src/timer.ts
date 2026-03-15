/**
 * Named timer management.
 */
export class TimerStore {
  private _timers = new Map<string, bigint>();
  private _counter = 0;

  /**
   * Start a named timer. Returns the label used.
   */
  start(label?: string): string {
    const name = label ?? `timer_${this._counter++}`;
    this._timers.set(name, process.hrtime.bigint());
    return name;
  }

  /**
   * End a named timer. Returns the elapsed time in milliseconds, or undefined if not found.
   */
  end(label?: string): { label: string; elapsed: number } | undefined {
    const name = label ?? `timer_${this._counter - 1}`;
    const start = this._timers.get(name);
    if (start === undefined) return undefined;
    this._timers.delete(name);
    const elapsed = Number(process.hrtime.bigint() - start) / 1e6;
    return { label: name, elapsed };
  }
}
