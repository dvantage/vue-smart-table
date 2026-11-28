<template>
  <div
    class="smart-table"
    :class="{
      'smart-table--hover': hover,
      'smart-table--fixed': fixed,
      'smart-table--source': source.length,
    }"
    :style="{ '--smart-table-scrollbar-width': `${scrollbarWidth}px` }"
  >
    <div class="smart-table__header" ref="header" v-if="showHeader">
      <table>
        <thead v-if="headersVisible.length" ref="thead">
          <tr>
            <th class="smart-table__selector" v-if="selected">
              <input
                type="checkbox"
                class="smart-table__checkbox"
                :checked="!!selector.length"
                :indeterminate="!!selector.length && selector.length < source.length"
                @change="onSelectAll"
              />
            </th>
            <template v-for="(header, i) in headersVisible" :key="header.key">
              <th
                :class="{ 'smart-table__fit-content': header.width === 'fit-content' }"
                :style="{
                  width: header.width !== 'fit-content' ? header.width : undefined,
                  'min-width': header.width !== 'fit-content' ? header.width : undefined,
                }"
                :data-key="header.key"
                :data-sort="!!header.sort"
                :data-search="searchable && headersVisible.length - 1 === i"
              >
                <smart-table-th
                  :header="header"
                  :sort="sort"
                  :search="search"
                  :searchable="searchable && headersVisible.length - 1 === i"
                  @update:sort="applySort"
                  @update:search="applySearch"
                />
              </th>
            </template>
          </tr>
        </thead>
      </table>
    </div>
    <div class="smart-table__body" ref="scrollbar">
      <virtual-scroll
        container-tag="table"
        content-tag="tbody"
        :scroller="scroller"
        :items="source"
        :item-size="itemSize"
        :disabled="!virtualScrollEnabled"
      >
        <template #default="{ item: row, index: i, scroller }">
          <tr
            :data-rowid="row[bindKey] || i"
            :class="{ 'smart-table__navigator': navigation, 'smart-table__selected': selector.checkSelect(row) }"
            @click="navigate($event, row)"
          >
            <td class="smart-table__selector prevent-default" v-if="selected">
              <input
                type="checkbox"
                class="smart-table__checkbox"
                :checked="selector.checkSelect(row)"
                @change="onSelectRow($event, row)"
              />
            </td>
            <template v-for="cell in rowCells(row, i)" :key="cell.header.key">
              <td
                :colspan="cell.colspan > 1 ? cell.colspan : undefined"
                :class="{ 'prevent-default': cell.header.preventDefault }"
                :data-key="cell.header.key"
              >
                <slot :name="cell.header.key" :item="row" :index="i" :scroller="scroller" />
              </td>
            </template>
          </tr>
        </template>
      </virtual-scroll>

      <div class="smart-table__empty" v-if="showEmptyText">
        <slot name="empty">{{ textEmpty }}</slot>
      </div>
    </div>

    <div class="smart-table__preloader" v-if="loading">
      <slot name="loading">
        <span class="smart-table__spinner" />
      </slot>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { Component, Prop, Ref, Vue, Watch } from '@dvantage/vue-facing-decorator';
import type { SmartTableCell, SmartTableCellParams, SmartTableHeader } from '../interfaces/smart-table.interface';
import type Sort from '../common/sort';
import Selector from '../common/selector';
import SmartTableTh from './smart-table-th.vue';
import VirtualScroll from './virtual-scroll.vue';

@Component({
  components: {
    SmartTableTh,
    VirtualScroll,
  },
  emits: ['update:selected', 'update:sort', 'update:search', 'navigate', 'scroll'],
})
class SmartTable extends Vue {
  @Prop({ type: [Array, Object], default: () => null })
  selected!: unknown[] | null;

  @Prop({ type: Array as PropType<SmartTableHeader[]>, default: () => [] })
  headers!: SmartTableHeader[];

  @Prop({ type: Array, default: () => [] })
  source!: unknown[];

  @Prop({ type: Object as PropType<Sort | null>, default: null })
  sort!: Sort | null;

  @Prop({ type: String, default: '' })
  search!: string;

  @Prop({ type: Boolean, default: false })
  hover!: boolean;

  @Prop({ type: Boolean, default: false })
  loading!: boolean;

  @Prop({ type: Boolean, default: false })
  navigation!: boolean;

  @Prop({ type: Boolean, default: false })
  fixed!: boolean;

  @Prop({ type: Boolean, default: false })
  searchable!: boolean;

  @Prop({ type: String, default: 'No results' })
  textEmpty!: string;

  @Prop({ type: String, default: '' })
  bindKey!: string;

  @Prop({ type: Number, default: 25 })
  staticItems!: number;

  @Prop({ type: Number, default: 48 })
  itemSize!: number;

  @Prop({ type: Boolean, default: true })
  showHeader!: boolean;

  @Prop({ type: Boolean, default: false })
  keepScroll!: boolean;

  @Prop({ type: Function as PropType<(params: SmartTableCellParams) => number>, default: null })
  colspan!: ((params: SmartTableCellParams) => number) | null;

  @Ref() header!: HTMLElement;

  @Ref() thead!: HTMLElement;

  @Ref() scrollbar!: HTMLElement;

  @Watch('source', { immediate: true })
  onSourceChange(val: unknown[]): void {
    this.selector.setSource(val);

    if (!this.keepScroll) {
      this.scrollToTop();
    }
  }

  @Watch('selected', { immediate: true })
  onSelectedChange(val: unknown[] | null): void {
    if (val) {
      this.selector.setSelected(val.slice());
    }
  }

  selector: Selector = new Selector();

  scroller: HTMLElement | null = null;

  scrollbarWidth = 0;

  resizeObserver: ResizeObserver | null = null;

  get headersVisible(): SmartTableHeader[] {
    return this.headers.filter((item) => !item.hidden);
  }

  get virtualScrollEnabled(): boolean {
    return this.source.length >= this.staticItems;
  }

  get showEmptyText(): boolean {
    return !(this.source.length || this.loading);
  }

  mounted(): void {
    this.getScroller();
    this.cloneHeader();
    this.syncScrolls();
    this.observeScrollbar();
  }

  beforeUnmount(): void {
    this.unSyncScrolls();
    this.unObserveScrollbar();
  }

  getScroller(): void {
    this.scroller = this.scrollbar;
  }

  scrollToTop(): void {
    if (this.scroller) {
      this.scroller.scrollTop = 0;
    }
  }

  rowCells(row: unknown, rowIndex: number): SmartTableCell[] {
    const cells: SmartTableCell[] = [];
    let coveredHeaders = 0;

    this.headersVisible.forEach((header) => {
      if (coveredHeaders > 0) {
        coveredHeaders -= 1;
        return;
      }

      const colspan = this.colspan ? Math.max(1, this.colspan({ item: row, header, index: rowIndex })) : 1;

      coveredHeaders = colspan - 1;
      cells.push({ header, colspan });
    });

    return cells;
  }

  navigate(e: Event, item: unknown): void {
    if (window.getSelection()!.type === 'Range') {
      return;
    }

    const selectorsExclude = ['button', 'a', 'label', '.prevent-default'];
    const nativeElement = this.$el;
    const stop = this.findBySelector(nativeElement, e.target as Element, selectorsExclude);

    if (!stop) {
      this.$emit('navigate', item);
    }
  }

  onSelectAll(event: Event): void {
    this.selector.toggleSelectAll((event.target as HTMLInputElement).checked);
    this.$emit('update:selected', this.selector.selected.slice());
  }

  onSelectRow(event: Event, row: unknown): void {
    this.selector.toggleSelect((event.target as HTMLInputElement).checked, row);
    this.$emit('update:selected', this.selector.selected.slice());
  }

  applySort(value: unknown): void {
    this.$emit('update:sort', value);
  }

  applySearch(value: string): void {
    this.$emit('update:search', value);
  }

  private syncScrolls(): void {
    this.header?.addEventListener('scroll', this.onSyncScrollHeader, { passive: true });
    this.scroller?.addEventListener('scroll', this.onSyncScrollBody, { passive: true });
  }

  private onSyncScrollHeader(): void {
    requestAnimationFrame(() => {
      if (this.scroller && this.header) {
        this.scroller.scrollLeft = this.header.scrollLeft;
      }
    });
  }

  private onSyncScrollBody(): void {
    if (this.scroller) {
      this.$emit('scroll', {
        scrollTop: this.scroller.scrollTop,
        scrollHeight: this.scroller.scrollHeight,
        clientHeight: this.scroller.clientHeight,
      });
    }

    requestAnimationFrame(() => {
      if (this.header && this.scroller) {
        this.header.scrollLeft = this.scroller.scrollLeft;
      }
    });
  }

  private unSyncScrolls(): void {
    this.header?.removeEventListener('scroll', this.onSyncScrollHeader);
    this.scroller?.removeEventListener('scroll', this.onSyncScrollBody);
  }

  private observeScrollbar(): void {
    if (!this.scroller) {
      return;
    }

    this.resizeObserver = new ResizeObserver(this.measureScrollbar);
    this.resizeObserver.observe(this.scroller);
  }

  private unObserveScrollbar(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  private measureScrollbar(): void {
    if (this.scroller) {
      this.scrollbarWidth = this.scroller.offsetWidth - this.scroller.clientWidth;
    }
  }

  private cloneHeader(): void {
    // Recommend synchronizing the sizes when the table is not fixed. Use ResizeObserver.
    if (!this.thead) {
      return;
    }

    const height = this.thead.clientHeight;
    const table = this.scroller?.querySelector('table');
    const clone = this.thead.cloneNode(true);

    table!.style.marginTop = `-${height}px`;
    table!.prepend(clone);
  }

  private findBySelector(sourceElement: Element, target: Element | null, selectors: string[]): boolean {
    if (target === sourceElement) {
      return false;
    }

    if (!target || selectors.some((selector) => target.matches(selector))) {
      return true;
    }

    return this.findBySelector(sourceElement, target.parentElement, selectors);
  }
}

export default SmartTable;
</script>

<style lang="scss" src="../styles/smart-table.scss"></style>
