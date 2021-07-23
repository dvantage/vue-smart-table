type Dir = 'ASC' | 'DESC' | null;

export default class Sorter {
  value!: Dir;

  private readonly defaultValue!: Dir;

  private generator!: Generator;

  constructor(defaultValue: Dir = null) {
    this.defaultValue = defaultValue;
  }

  init(start: Dir = this.defaultValue): void {
    this.value = start;
    this.generator = this.generate();
  }

  sort(): Dir {
    this.value = this.generator.next().value;

    if (this.value === this.defaultValue) {
      this.init();
    }

    return this.value;
  }

  private *generate(ascending: Dir = 'ASC', descending: Dir = 'DESC', def: Dir = null): Generator {
    if (this.value === def) {
      yield ascending;
    }

    if (this.value === ascending) {
      yield descending;
    }

    return def;
  }
}
