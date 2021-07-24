<template>
  <div
    class="smart-table"
    :class="{
      'smart-table--hover': hover,
      'smart-table--fixed': fixed,
      'smart-table--source': source.length,
    }"
  >
    <scrollbar class="smart-table__wrapper" ref="wrapper">
      <table>
        <thead v-if="headers" ref="thead">
          <tr>
            <th class="smart-table__selector" v-if="selected">
              <checkbox :model-value="!!selector.length" minus @change="selector.toggleSelectAll($event)" />
            </th>
            <template v-for="header in headers">
              <th
                :class="{ 'smart-table__fit-content': header.width === 'fit-content' }"
                :style="{
                  width: header.width !== 'fit-content' ? header.width : null,
                  'min-width': header.width !== 'fit-content' ? header.width : null,
                }"
                :key="header.key"
                :data-key="header.key"
                :data-sort="!!header.sort"
              >
                <smart-table-th :sort="sort" :header="header" @update:sort="applySort" />
              </th>
            </template>
          </tr>
        </thead>
        <tbody v-if="!showEmptyText">
          <template v-for="(row, i) in source">
            <tr
              :key="row[bindKey] || row"
              :class="{ 'smart-table__navigator': navigation, 'smart-table__selected': selector.checkSelect(row) }"
              @click="navigate($event, row)"
            >
              <td class="smart-table__selector prevent-default" v-if="selected">
                <checkbox :model-value="selector.checkSelect(row)" @change="selector.toggleSelect($event, row)" />
              </td>
              <template v-for="col in headers">
                <td :class="{ 'prevent-default': col.preventDefault }" :key="col.key">
                  <slot :name="col.key" :item="row" :index="i" />
                </td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>

      <transition name="fade">
        <div class="smart-table__empty" v-if="showEmptyText">
          {{ textEmpty }}
        </div>
      </transition>
    </scrollbar>

    <transition name="fade">
      <preloader class="smart-table__preloader" :style="{ top: `${theadHeight}px` }" v-if="loading" type="circle" />
    </transition>
  </div>
</template>

<script lang="ts">
import { PropType } from 'vue';
import { Component, Model, Prop, Vue, Watch } from 'vue-property-decorator';
import { SmartTableHeader } from '@/interfaces/smart-table.interface';
import Sort from '@/common/sort';
import Selector from '@/common/selector';
import SmartTableTh from '@/components/smart-table-th.vue';
import Scrollbar from '@/components/scrollbar.vue';
import Checkbox from '@/components/checkbox.vue';
import Preloader from '@/components/preloader.vue';

@Component({
  components: {
    SmartTableTh,
    Scrollbar,
    Checkbox,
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

  @Prop({ type: Boolean, default: false })
  hover!: boolean;

  @Prop({ type: Boolean, default: false })
  loading!: boolean;

  @Prop({ type: Boolean, default: false })
  navigation!: boolean;

  @Prop({ type: Boolean, default: false })
  fixed!: boolean;

  @Prop({ type: String, default: 'No results' })
  textEmpty!: string;

  @Prop({ type: String, default: '' })
  bindKey!: string;

  @Watch('source', { immediate: true })
  onSourceChange(val: unknown[]): void {
    this.selector.setSource(val);

    this.toScrollTop();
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

  theadHeight = 0;

  get showEmptyText(): boolean {
    return !(this.source.length || this.loading);
  }

  mounted(): void {
    const elem = this.$refs?.thead as HTMLElement;

    this.theadHeight = elem?.clientHeight || 0;
  }

  toScrollTop(): void {
    const wrapper = this.$refs.wrapper as HTMLElement;

    if (wrapper) {
      wrapper.scrollTop = 0;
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
}
</script>
