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

      <svg
        class="smart-table-th__icon-sort"
        v-if="sortable"
        width="8"
        height="16"
        viewBox="0 0 8 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          :class="{ active: iconSortUp }"
          d="M8 11.4433L7.057 10.5L3.99867 13.613L0.943 10.5L8.24688e-08 11.4433L3.99867 15.5L8 11.4433Z"
          fill="currentColor"
        />
        <path
          :class="{ active: iconSortDown }"
          d="M8 4.55667L7.057 5.5L3.99867 2.387L0.943 5.5L8.24688e-08 4.55667L3.99867 0.5L8 4.55667Z"
          fill="currentColor"
        />
      </svg>
    </component>

    <div class="smart-table-th__search-wrapper" v-if="searchable">
      <div class="smart-table-th__search-panel" :class="{ 'smart-table-th__search-panel--active': shownSearch }">
        <button
          type="button"
          class="smart-table-th__search-btn"
          :class="{ 'smart-table-th__search-btn--active': search && !shownSearch }"
          @click="showSearch"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M11.0312 9.82043H10.3895L10.1675 9.59845C10.9586 8.6823 11.4348 7.4917 11.4348 6.1881C11.4348 3.29031
                 9.08589 0.941406 6.1881 0.941406C3.29031 0.941406 0.941406 3.29031 0.941406 6.1881C0.941406 9.08589
                 3.29031 11.4348 6.1881 11.4348C7.4917 11.4348 8.6823 10.9586 9.59845 10.1716L9.82043
                 10.3935V11.0312L13.8563 15.0591L15.0591 13.8563L11.0312 9.82043ZM6.1881 9.82043C4.18225
                 9.82043 2.55577 8.19395 2.55577 6.1881C2.55577 4.18225 4.18225 2.55577 6.1881 2.55577C8.19395
                 2.55577 9.82043 4.18225 9.82043 6.1881C9.82043 8.19395 8.19395 9.82043 6.1881 9.82043Z"
              fill="currentColor"
            />
          </svg>
        </button>

        <div class="smart-table-th__search-control">
          <input
            type="text"
            class="smart-table-th__search-input"
            placeholder="Search"
            ref="inputSearch"
            :value="search"
            @keypress.prevent.enter="hideSearch"
            @input="onInput"
          />
          <button type="button" class="smart-table-th__search-cancel" @click="hideSearch">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M20.625 1.375L1.375 20.625"
                stroke-width="3"
                stroke="currentColor"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M1.375 1.375L20.625 20.625"
                stroke-width="3"
                stroke="currentColor"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { Component, Prop, Ref, Vue, Watch } from '@dvantage/vue-facing-decorator';
import type { SmartTableHeader } from '../interfaces/smart-table.interface';
import Sort from '../common/sort';
import Sorter from '../common/sorter';

@Component({
  emits: ['update:sort', 'update:search'],
})
class SmartTableTh extends Vue {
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

  searchTimer: ReturnType<typeof setTimeout> | undefined;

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

  beforeUnmount(): void {
    clearTimeout(this.searchTimer);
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

export default SmartTableTh;
</script>

<style lang="scss" src="../styles/smart-table-th.scss"></style>
