import { h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SmartTable from '../src/components/smart-table.vue';
import type {
  SmartTableCellParams,
  SmartTableHeader,
  SmartTableSlotProps,
} from '../src/interfaces/smart-table.interface';

interface Row {
  id: number;
  name: string;
  price: number;
  wide?: boolean;
}

const HEADERS: SmartTableHeader[] = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price', width: '82px' },
];

const createRows = (count: number): Row[] =>
  Array.from(Array(count).keys(), (rowIndex) => ({
    id: rowIndex + 1,
    name: `Track ${rowIndex + 1}`,
    price: 100 + rowIndex,
  }));

const SLOTS = {
  name: ({ item }: SmartTableSlotProps) => h('span', { class: 'name' }, (item as Row).name),
  price: ({ item }: SmartTableSlotProps) => h('button', { type: 'button', class: 'price' }, `$${(item as Row).price}`),
};

let resizeCallbacks: ResizeObserverCallback[] = [];

class ResizeObserverStub {
  constructor(callback: ResizeObserverCallback) {
    resizeCallbacks.push(callback);
  }

  observe(): void {}

  disconnect(): void {}
}

const notifyResize = () => {
  resizeCallbacks.forEach((callback) => callback([], new ResizeObserverStub(() => {}) as unknown as ResizeObserver));
};

const defineBody = (body: HTMLElement, sizes: Record<string, number>) => {
  Object.entries(sizes).forEach(([property, size]) => {
    Object.defineProperty(body, property, { value: size, writable: true, configurable: true });
  });
};

describe('SmartTable', () => {
  beforeEach(() => {
    resizeCallbacks = [];
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders a header cell per column and fills the cells from named slots', () => {
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: createRows(3) }, slots: SLOTS });

    expect(wrapper.findAll('.smart-table__header th').map((cell) => cell.text())).toEqual(['Name', 'Price']);
    expect(wrapper.findAll('.smart-table__body tbody tr')).toHaveLength(3);
    expect(wrapper.find('.smart-table__body tbody .name').text()).toBe('Track 1');
    expect(wrapper.find('.smart-table__header th[data-key="price"]').attributes('style')).toContain('width: 82px');
  });

  it('spans a cell over the next column and skips the covered cell', () => {
    const rows = createRows(2);
    rows[0].wide = true;
    const wrapper = mount(SmartTable, {
      props: {
        headers: HEADERS,
        source: rows,
        colspan: ({ item, header }: SmartTableCellParams) => (header.key === 'name' && (item as Row).wide ? 2 : 1),
      },
      slots: SLOTS,
    });
    const [firstRow, secondRow] = wrapper.findAll('.smart-table__body tbody tr');

    expect(firstRow.findAll('td')).toHaveLength(1);
    expect(firstRow.find('td').attributes('colspan')).toBe('2');
    expect(secondRow.findAll('td')).toHaveLength(2);
  });

  it('keeps data order while scrolling over rows that repeat an id', async () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const rows = createRows(100);
    rows[20].id = rows[10].id;
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: rows, bindKey: 'id' }, slots: SLOTS });
    const body = wrapper.find('.smart-table__body').element as HTMLElement;

    defineBody(body, { clientHeight: 480, offsetWidth: 600, clientWidth: 600, scrollTop: 0 });
    notifyResize();
    await nextTick();
    body.scrollTop = 480;
    body.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await nextTick();

    const bodyRows = wrapper.findAll('.smart-table__body tbody tr');

    expect(bodyRows.map((row) => row.find('.name').text())).toEqual(rows.slice(8, 22).map((row) => row.name));
    expect(bodyRows[2].attributes('data-rowid')).toBe(String(rows[10].id));
    expect(bodyRows[12].attributes('data-rowid')).toBe(String(rows[10].id));
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it('shows the empty text only when there are no rows and nothing is loading', async () => {
    const wrapper = mount(SmartTable, {
      props: { headers: HEADERS, source: [], textEmpty: 'Nothing here' },
      slots: SLOTS,
    });

    expect(wrapper.find('.smart-table__empty').text()).toBe('Nothing here');
    expect(wrapper.find('.smart-table__preloader').exists()).toBe(false);

    await wrapper.setProps({ loading: true });

    expect(wrapper.find('.smart-table__empty').exists()).toBe(false);
    expect(wrapper.find('.smart-table__preloader .smart-table__spinner').exists()).toBe(true);

    await wrapper.setProps({ loading: false, source: createRows(1) });

    expect(wrapper.find('.smart-table__empty').exists()).toBe(false);
    expect(wrapper.find('.smart-table__preloader').exists()).toBe(false);
  });

  it('emits the scroll position of the body', async () => {
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: createRows(3) }, slots: SLOTS });
    const body = wrapper.find('.smart-table__body').element as HTMLElement;

    defineBody(body, { scrollTop: 120, scrollHeight: 2400, clientHeight: 600 });
    body.dispatchEvent(new Event('scroll'));

    expect(wrapper.emitted('scroll')).toEqual([[{ scrollTop: 120, scrollHeight: 2400, clientHeight: 600 }]]);
  });

  it('keeps the scroll position when rows change with keep-scroll and returns to the top without it', async () => {
    const keepingTable = mount(SmartTable, {
      props: { headers: HEADERS, source: createRows(3), keepScroll: true },
      slots: SLOTS,
    });
    const resettingTable = mount(SmartTable, { props: { headers: HEADERS, source: createRows(3) }, slots: SLOTS });
    const keepingBody = keepingTable.find('.smart-table__body').element as HTMLElement;
    const resettingBody = resettingTable.find('.smart-table__body').element as HTMLElement;

    defineBody(keepingBody, { scrollTop: 300 });
    defineBody(resettingBody, { scrollTop: 300 });
    await keepingTable.setProps({ source: createRows(6) });
    await resettingTable.setProps({ source: createRows(6) });

    expect(keepingBody.scrollTop).toBe(300);
    expect(resettingBody.scrollTop).toBe(0);
  });

  it('emits navigate for a click on a row but not for a click on a button inside it', async () => {
    const rows = createRows(2);
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: rows, navigation: true }, slots: SLOTS });

    await wrapper.find('.smart-table__body tbody .name').trigger('click');
    await wrapper.find('.smart-table__body tbody .price').trigger('click');

    expect(wrapper.emitted('navigate')).toEqual([[rows[0]]]);
  });

  it('adds a checkbox column and reports selected rows', async () => {
    const rows = createRows(2);
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: rows, selected: [] }, slots: SLOTS });
    const checkbox = wrapper.find('.smart-table__body tbody .smart-table__checkbox');

    (checkbox.element as HTMLInputElement).checked = true;
    await checkbox.trigger('change');

    expect(wrapper.find('.smart-table__header .smart-table__checkbox').exists()).toBe(true);
    expect(wrapper.emitted('update:selected')).toEqual([[[rows[0]]]]);
  });

  it('pads the header by the width of the body scrollbar', async () => {
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: createRows(3) }, slots: SLOTS });
    const body = wrapper.find('.smart-table__body').element as HTMLElement;

    defineBody(body, { offsetWidth: 608, clientWidth: 600 });
    notifyResize();
    await nextTick();

    expect(wrapper.attributes('style')).toContain('--smart-table-scrollbar-width: 8px');
  });

  it('keeps the header copy hidden after the rows drop below the virtual scroll threshold', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.tagName === 'THEAD' ? 38 : 0;
    });
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: createRows(30) }, slots: SLOTS });
    const bodyTable = wrapper.find('.smart-table__body table').element as HTMLElement;

    await wrapper.setProps({ source: [] });
    await wrapper.setProps({ source: createRows(30) });

    expect(bodyTable.style.marginTop).toBe('-38px');
  });

  it('renders only the rows near the visible part of a long table', async () => {
    const wrapper = mount(SmartTable, { props: { headers: HEADERS, source: createRows(100) }, slots: SLOTS });
    const body = wrapper.find('.smart-table__body').element as HTMLElement;

    defineBody(body, { clientHeight: 480, offsetWidth: 600, clientWidth: 600 });
    notifyResize();
    await nextTick();

    expect(wrapper.findAll('.smart-table__body tbody tr')).toHaveLength(14);
  });
});
