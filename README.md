# @dvantage/vue-smart-table

Virtual scroll table for Vue 3. Only the rows in view are rendered, the header stays on top while the body scrolls, and the table supports sorting, search in the last header cell, row selection and merged cells.

The table was originally written by Sergei Shilkin ([r0fest](https://github.com/r0fest)) for Vue 2 in 2021. This repository keeps the history of the original files and continues it on Vue 3.

## Installation

```bash
npm install @dvantage/vue-smart-table
```

## Usage

```vue
<template>
  <smart-table
    class="tracks-table"
    :headers="headers"
    :source="tracks"
    :loading="loading"
    bind-key="id"
    hover
    keep-scroll
    @scroll="loadNextPage"
  >
    <template #name="{ item }">{{ item.name }}</template>
    <template #price="{ item }">${{ item.price }}</template>
  </smart-table>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { SmartTable } from '@dvantage/vue-smart-table';
import type { SmartTableHeader, SmartTableScrollParams } from '@dvantage/vue-smart-table';
import '@dvantage/vue-smart-table/style.css';
import { fetchTracks } from './api';

const headers: SmartTableHeader[] = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price', width: '82px' },
];

const tracks = ref<{ id: number; name: string; price: number }[]>([]);
const loading = ref(false);

let pending = false;

async function loadNextPage({ scrollTop, scrollHeight, clientHeight }: SmartTableScrollParams): Promise<void> {
  if (pending || scrollHeight - scrollTop - clientHeight > 500) {
    return;
  }

  pending = true;
  tracks.value = tracks.value.concat(await fetchTracks(tracks.value.length));
  pending = false;
}
</script>

<style>
.tracks-table {
  height: 600px;
}
</style>
```

The table fills the height of its root element, so give it a height or put it into a flex container.

## SmartTable props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `headers` | `SmartTableHeader[]` | `[]` | Columns in display order. |
| `source` | `unknown[]` | `[]` | Rows. |
| `bind-key` | `string` | `''` | Row field written to the `data-rowid` attribute of the row. |
| `item-size` | `number` | `48` | Row height in pixels. Every row must have this height. |
| `static-items` | `number` | `25` | Virtual scrolling starts when the table has this many rows. |
| `show-header` | `boolean` | `true` | Renders the header row. |
| `keep-scroll` | `boolean` | `false` | Keeps the scroll position when `source` changes, for pages appended on scroll. |
| `colspan` | `(params: SmartTableCellParams) => number` | `null` | Number of columns the cell spans; the covered cells are not rendered. |
| `loading` | `boolean` | `false` | Shows the loading overlay. |
| `text-empty` | `string` | `'No results'` | Text shown when there are no rows. |
| `hover` | `boolean` | `false` | Highlights the row under the cursor. |
| `fixed` | `boolean` | `false` | Uses `table-layout: fixed`. |
| `navigation` | `boolean` | `false` | Shows the pointer cursor on rows. |
| `sort` | `Sort \| null` | `null` | Current sort, `v-model:sort`. |
| `search` | `string` | `''` | Current search text, `v-model:search`. |
| `searchable` | `boolean` | `false` | Adds the search field to the last header cell. |
| `selected` | `unknown[] \| null` | `null` | Selected rows, `v-model:selected`. Passing an array adds the checkbox column. |

`SmartTableHeader` fields: `key`, `label`, `width` (a CSS width or `'fit-content'`), `sort` (`true` or the sort field name), `classes`, `hidden`, `preventDefault` (clicks in the cell do not emit `navigate`).

## Events

| Event | Payload | When |
| --- | --- | --- |
| `scroll` | `{ scrollTop, scrollHeight, clientHeight }` | The body scrolls. |
| `navigate` | row | A row is clicked outside buttons, links, labels and `.prevent-default`. |
| `update:sort` | `Sort \| null` | A sortable header is clicked. |
| `update:search` | `string` | The search text changes, 300 ms after the last key. |
| `update:selected` | `unknown[]` | A checkbox changes. |

## Slots

| Slot | Props | Content |
| --- | --- | --- |
| header key, for example `#name` | `{ item, index, scroller }` | Cell of that column. `index` is the row index in `source`. |
| `#empty` | — | Replaces `text-empty`. |
| `#loading` | — | Replaces the spinner of the loading overlay. |

The component exposes `scrollToTop()` and the scrolling element `scroller` through a template ref.

`VirtualScroll` can be used on its own for any list with a fixed item height: pass `items`, `item-size` and the scrolling element as `scroller`, and render each item in the default slot.

## Styling

Import `@dvantage/vue-smart-table/style.css` once. Colors are CSS variables on `.smart-table` and `.smart-table-th`:

| Variable | Default |
| --- | --- |
| `--smart-table-header-color` | `#777` |
| `--smart-table-header-background` | `#202020` |
| `--smart-table-cell-color` | `#848484` |
| `--smart-table-row-border` | `#373737` |
| `--smart-table-row-hover-color` | `rgba(255, 255, 255, 0.88)` |
| `--smart-table-row-hover-background` | `#1b1b1b` |
| `--smart-table-preloader-background` | `rgba(19, 19, 19, 0.5)` |
| `--smart-table-spinner-color` | `#4aa4ff` |
| `--smart-table-th-active-color` | `#4aa4ff` |
| `--smart-table-th-search-background` | `#2f2f2f` |
| `--smart-table-th-search-color` | `#fff` |
| `--smart-table-th-search-hover-color` | `rgba(255, 255, 255, 0.88)` |
| `--smart-table-th-search-cancel-background` | `#848484` |

## License

MIT
