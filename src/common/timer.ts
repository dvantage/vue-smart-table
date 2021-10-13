import Pure from '@/decorators/pure.decorator';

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

  @Pure({ primitive: true })
  static hours(value: number): number {
    return value * Timer.minutes(60);
  }

  @Pure({ primitive: true })
  static minutes(value: number): number {
    return value * Timer.seconds(60);
  }

  @Pure({ primitive: true })
  static seconds(value: number): number {
    return value * 1000;
  }
}
