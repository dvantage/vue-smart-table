<template>
  <component
    :is="sortable ? 'button' : 'span'"
    :type="sortable ? 'button' : null"
    class="smart-table-th"
    :class="{ 'smart-table-th--sortable': sortable }"
    @click="sorting"
  >
    <span class="smart-table-th__text" :class="{ 'smart-table-th__text--active': sorter.value }">
      {{ header.label }}
    </span>

    <icon-sort class="smart-table-th__icon-sort" v-if="sortable" :up="iconSortUp" :down="iconSortDown" />
  </component>
</template>

<script lang="ts">
import { PropType } from 'vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { SmartTableHeader } from '@/interfaces/smart-table.interface';
import Sort from '@/common/sort';
import Sorter from '@/common/sorter';
import IconSort from '@/components-icon/icon-sort.vue';

@Component({
  components: {
    IconSort,
  },
})
export default class SmartTableTh extends Vue {
  @Prop({ type: Object as PropType<Sort | null>, default: null })
  sort!: Sort | null;

  @Prop({ type: Object as PropType<SmartTableHeader> })
  header!: SmartTableHeader;

  @Watch('sort', { immediate: true })
  onChangeSort(val: Sort | null): void {
    this.sorter.init(val?.sort_by === this.sortKey ? val?.sort_dir : null);
  }

  sorter: Sorter = new Sorter();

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
}
</script>
