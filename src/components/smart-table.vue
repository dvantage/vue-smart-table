<template>
  <div
    class="smart-table"
    :class="{
      'smart-table--hover': hover,
      'smart-table--fixed': fixed,
      'smart-table--source': source.length,
    }"
  >
    <div class="smart-table__header">
      <table>
        <thead v-if="headersVisible.length" ref="thead">
          <tr>
            <th class="smart-table__selector" v-if="selected">
              <control-checkbox :model-value="!!selector.length" minus @change="selector.toggleSelectAll($event)" />
            </th>
            <template v-for="(header, i) in headersVisible">
              <th
                :class="{ 'smart-table__fit-content': header.width === 'fit-content' }"
                :style="{
                  width: header.width !== 'fit-content' ? header.width : null,
                  'min-width': header.width !== 'fit-content' ? header.width : null,
                }"
                :key="header.key"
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
    <scrollbar class="smart-table__wrapper" ref="scrollbar">
      <virtual-scroll
        ref="wrapper"
        container-tag="table"
        content-tag="tbody"
        :scroller="scroller"
        :items="source"
        :item-size="48"
        :disabled="!virtualScrollEnabled"
      >
        <template slot-scope="{ item: row, index: i }">
          <tr
            :key="row[bindKey] || i"
            :class="{ 'smart-table__navigator': navigation, 'smart-table__selected': selector.checkSelect(row) }"
            @click="navigate($event, row)"
          >
            <td class="smart-table__selector prevent-default" v-if="selected">
              <control-checkbox :model-value="selector.checkSelect(row)" @change="selector.toggleSelect($event, row)" />
            </td>
            <template v-for="col in headersVisible">
              <td :class="{ 'prevent-default': col.preventDefault }" :key="col.key" :data-key="col.key">
                <slot :name="col.key" :item="row" :index="i" />
              </td>
            </template>
          </tr>
        </template>
      </virtual-scroll>

      <transition name="fade">
        <div class="smart-table__empty" v-if="showEmptyText">
          {{ textEmpty }}
        </div>
      </transition>

      <transition name="fade">
        <preloader class="smart-table__preloader" v-if="loading" type="circle" :style="preloaderStyles" />
      </transition>
    </scrollbar>
  </div>
</template>

<script lang="ts">
import { PropType } from 'vue';
import { Component, Model, Prop, Ref, Vue, Watch } from 'vue-property-decorator';
import { SmartTableHeader } from '@/interfaces/smart-table.interface';
import Sort from '@/common/sort';
import Selector from '@/common/selector';
import SmartTableTh from '@/components/smart-table-th.vue';
import Scrollbar from '@/components/scrollbar.vue';
import VirtualScroll from '@/components/virtual-scroll.vue';
import ControlCheckbox from '@/components/forms/controls/control-checkbox.vue';
import Preloader from '@/components/preloader.vue';

@Component({
  components: {
    SmartTableTh,
    Scrollbar,
    VirtualScroll,
    ControlCheckbox,
    Preloader,
  },
})
export default class SmartTable extends Vue {
  @Model('select', { type: [Array, Object], default: () => null })
  selected!: unknown[];

  @Prop({ type: Array as PropType<SmartTableHeader[]>, default: [] })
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

  @Ref() wrapper!: VirtualScroll;

  @Ref() thead!: HTMLElement;

  @Ref() scrollbar!: Scrollbar;

  @Watch('source', { immediate: true })
  onSourceChange(val: unknown[]): void {
    this.selector.setSource(val);

    this.scrollToTop();
  }

  @Watch('selected', { immediate: true })
  onSelectedChange(val: unknown[]): void {
    if (val) {
      this.selector.setSelected(val);
    }
  }

  selector: Selector = new Selector({
    afterSelect: (selected) => {
      this.$emit('select', selected);
    },
  });

  scroller: Element | null = null;

  preloaderStyles: { height?: string } = {};

  // preloaderObserver = new ResizeObserver((entries) => {
  //   this.setPreloaderStyles(entries[0].contentRect.height);
  // });

  get headersVisible(): SmartTableHeader[] {
    return this.headers.filter((item) => !item.hidden);
  }

  get virtualScrollEnabled(): boolean {
    return this.source.length >= 500;
  }

  get showEmptyText(): boolean {
    return !(this.source.length || this.loading);
  }

  mounted(): void {
    this.getScroller();
    this.cloneHeader();
  }

  destroyed(): void {
    // this.preloaderObserver.disconnect();
  }

  getScroller(): void {
    this.scroller = this.scrollbar?.scrollElement;
  }

  scrollToTop(): void {
    if (this.scrollbar) {
      this.scrollbar.scrollToTop();
    }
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

  applySort(value: unknown): void {
    this.$emit('update:sort', value);
  }

  applySearch(value: string): void {
    this.$emit('update:search', value);
  }

  // TODO syncing scrolls
  // TODO syncing sizes
  private cloneHeader(): void {
    if (!this.thead) {
      return;
    }

    const wrapper = this.wrapper.$el as HTMLElement;
    const height = this.thead.clientHeight;
    const table = this.scroller?.querySelector('table');
    const clone = this.thead.cloneNode(true);

    wrapper.style.marginTop = `-${height}px`;
    table!.prepend(clone);
  }

  private findBySelector(srcTarget: Element, target: Element, selectors: string | string[]): boolean {
    const listSelectors = Array.isArray(selectors) ? selectors : [selectors];

    if (target === srcTarget) {
      return false;
    }

    // eslint-disable-next-line no-restricted-syntax
    for (const selector of listSelectors) {
      if (!target || target.matches(selector)) {
        return true;
      }
    }

    const parentTarget = target.parentNode as HTMLElement;

    return this.findBySelector(srcTarget, parentTarget, selectors);
  }
  //
  // setPreloaderStyles(): void {
  //   const wrapper = this.scrollbar.$el;
  //
  //   this.preloaderStyles = { height: `${wrapper.clientHeight}px` };
  // }
  //
  // onPreloaderEnter(): void {
  //   this.setPreloaderStyles();
  //
  //   window.addEventListener('resize', this.setPreloaderStyles, false);
  //   // this.preloaderObserver.observe(this.scrollbar?.$el);
  // }
  //
  // onPreloaderLeave(): void {
  //   window.removeEventListener('resize', this.setPreloaderStyles, false);
  //   // this.preloaderObserver.unobserve(this.scrollbar?.$el);
  // }
}
</script>
