interface SelectorConstructor {
  source?: unknown[];
  selected?: unknown[];
  afterSelect?: (selected: unknown[]) => void;
}

export default class Selector {
  source: unknown[] = [];

  selected: unknown[] = [];

  private selectedMap: Map<unknown, true> = new Map();

  private afterSelect: SelectorConstructor['afterSelect'];

  get length(): number {
    return this.selected.length;
  }

  constructor({ source = [], selected = [], afterSelect }: SelectorConstructor = {}) {
    this.source = source;
    this.selected = selected;
    this.afterSelect = afterSelect;
  }

  setSource(source: unknown[]): void {
    this.source = source;
  }

  setSelected(selected: unknown[]): void {
    this.selected = selected;

    this.selectedMap = new Map();

    this.selected.forEach((item) => {
      this.selectedMap.set(item, true);
    });
  }

  checkSelect(item: unknown): boolean {
    return !!this.selectedMap.get(item);
  }

  toggleSelectAll(checked: boolean): void {
    if (checked) {
      this.selectAll();
    } else {
      this.unSelectAll();
    }
  }

  selectAll(): void {
    this.selected = this.source.slice();

    this.selected.forEach((item) => {
      this.selectedMap.set(item, true);
    });

    this.doAfterSelect();
  }

  unSelectAll(): void {
    this.selected = [];
    this.selectedMap = new Map();

    this.doAfterSelect();
  }

  toggleSelect(checked: boolean, item: unknown): void {
    if (checked) {
      this.select(item);
    } else {
      this.unSelect(item);
    }
  }

  select(item: unknown): void {
    this.selected.push(item);
    this.selectedMap.set(item, true);

    this.doAfterSelect();
  }

  unSelect(item: unknown): void {
    const index = this.selected.findIndex((selected) => selected === item);

    if (index !== -1) {
      this.selected.splice(index, 1);
    }

    this.selectedMap.delete(item);

    this.doAfterSelect();
  }

  doAfterSelect(): void {
    if (this.afterSelect) {
      this.afterSelect(this.selected);
    }
  }
}
