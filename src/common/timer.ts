export default class Timer {
  timerId!: ReturnType<typeof setTimeout>;

  start!: number;

  remaining: number;

  callback: () => void;

  constructor(callback: () => void, delay: number) {
    this.remaining = delay || 0;
    this.callback = callback;

    this.resume();
  }

  pause(): void {
    clearTimeout(this.timerId);

    this.remaining -= Date.now() - this.start;
  }

  resume(): void {
    this.start = Date.now();

    clearTimeout(this.timerId);

    this.timerId = setTimeout(this.callback, this.remaining);
  }

  destroy(): void {
    clearTimeout(this.timerId);
  }
}
