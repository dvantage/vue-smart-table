<template>
  <div
    class="smart-table-th"
    :class="{ 'smart-table-th--sortable': sortable, 'smart-table-th--searchable': searchable }"
  >
    <component
      class="smart-table-th__control"
      :is="sortable ? 'button' : 'span'"
      :type="sortable ? 'button' : null"
      @click="sorting"
    >
      <span class="smart-table-th__text" :class="[header.classes, { 'smart-table-th__text--active': sorter.value }]">
        {{ header.label }}
      </span>

      <icon-sort class="smart-table-th__icon-sort" v-if="sortable" :up="iconSortUp" :down="iconSortDown" />
    </component>

    <div class="smart-table-th__search-wrapper" v-if="searchable">
      <div class="smart-table-th__search-panel" :class="{ 'smart-table-th__search-panel--active': shownSearch }">
        <button-base
          class="smart-table-th__search-btn"
          :class="{ 'smart-table-th__search-btn--active': search && !shownSearch }"
          :colored="false"
          inline
          @click="showSearch"
        >
          <template v-slot:icon>
            <icon-search />
          </template>
        </button-base>

        <div class="smart-table-th__search-control">
          <input
            v-input="['letterEn', 'space', 'number']"
            type="text"
            class="smart-table-th__search-input"
            placeholder="Search"
            ref="inputSearch"
            :value="search"
            @keypress.prevent.enter="hideSearch"
            @input="onInput"
          />
          <button-base class="smart-table-th__search-cancel" :colored="false" circle @click="hideSearch">
            <template v-slot:icon>
              <icon-times bold />
            </template>
          </button-base>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { PropType } from 'vue';
import { Component, Prop, Ref, Vue, Watch } from 'vue-property-decorator';
import { SmartTableHeader } from '@/interfaces/smart-table.interface';
import Sort from '@/common/sort';
import Sorter from '@/common/sorter';
import ButtonBase from '@/components/buttons/button-base.vue';
import IconSort from '@/components-icon/icon-sort.vue';
import IconSearch from '@/components-icon/icon-search.vue';
import IconTimes from '@/components-icon/icon-times.vue';
import Input from '@/directives/input';

@Component({
  components: {
    ButtonBase,
    IconSort,
    IconSearch,
    IconTimes,
  },
  directives: {
    Input,
  },
})
export default class SmartTableTh extends Vue {
  @Prop({ type: Object as PropType<Sort | null>, default: null })
  sort!: Sort | null;

  @Prop({ type: String, default: '' })
  search!: string;

  @Prop({ type: Boolean, default: false })
  searchable!: boolean;

  @Prop({ type: Object as PropType<SmartTableHeader> })
  header!: SmartTableHeader;

  @Ref() inputSearch!: HTMLInputElement;

  @Watch('sort', { immediate: true })
  onChangeSort(val: Sort | null): void {
    this.sorter.init(val?.sort_by === this.sortKey ? val?.sort_dir : null);
  }

  sorter: Sorter = new Sorter();

  shownSearch = false;

  searchTimer: any;

  get sortable(): boolean {
    return !!this.header.sort;
  }

  get sortKey(): string {
    if (typeof this.header?.sort === 'string') {
      return this.header.sort;
    }

    return this.header.key;
  }

  get iconSortUp(): boolean {
    return this.checkIconSortActive('DESC');
  }

  get iconSortDown(): boolean {
    return this.checkIconSortActive('ASC');
  }

  sorting(): void {
    if (!this.sortable) {
      return;
    }

    const dir = this.sorter.sort();
    const sort = typeof dir === 'string' ? new Sort({ sort_by: this.sortKey, sort_dir: dir }) : null;

    this.$emit('update:sort', sort);
  }

  checkIconSortActive(dir: Sorter['value']): boolean {
    return this.sorter?.value === dir;
  }

  showSearch(): void {
    this.shownSearch = true;
    this.inputSearch.focus();
  }

  hideSearch(): void {
    this.shownSearch = false;
    this.inputSearch.blur();
  }

  doSearch(value: string): void {
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {
      this.$emit('update:search', value);
    }, 300);
  }

  onInput(): void {
    this.doSearch(this.inputSearch.value);
  }
}
</script>
