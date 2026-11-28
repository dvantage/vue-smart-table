import { h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import VirtualScroll from '../src/components/virtual-scroll.vue';
import type { SmartTableSlotProps } from '../src/interfaces/smart-table.interface';

interface Row {
  id: number;
  name: string;
}

const ROW_HEIGHT = 48;
const VISIBLE_HEIGHT = 480;

const createRows = (count: number): Row[] =>
  Array.from(Array(count).keys(), (rowIndex) => ({ id: rowIndex, name: `Row ${rowIndex}` }));

const createScroller = (): HTMLElement => {
  const scroller = document.createElement('div');

  Object.defineProperty(scroller, 'clientHeight', { value: VISIBLE_HEIGHT, configurable: true });
  Object.defineProperty(scroller, 'scrollTop', { value: 0, writable: true, configurable: true });
  document.body.appendChild(scroller);

  return scroller;
};

const waitForFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

const rowSlot = ({ item }: SmartTableSlotProps) => h('div', { class: 'row' }, (item as Row).name);

describe('VirtualScroll', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('renders every item when it is disabled', () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: createRows(30), itemSize: ROW_HEIGHT, disabled: true },
      slots: { default: rowSlot },
    });

    expect(wrapper.findAll('.row')).toHaveLength(30);
  });

  it('renders only the items near the visible area', async () => {
    const scroller = createScroller();
    const wrapper = mount(VirtualScroll, {
      props: { items: createRows(100), itemSize: ROW_HEIGHT, scroller },
      slots: { default: rowSlot },
    });

    await nextTick();

    expect(wrapper.findAll('.row')).toHaveLength(14);
    expect(wrapper.find('.row').text()).toBe('Row 0');
    expect(wrapper.attributes('style')).toContain(`min-height: ${100 * ROW_HEIGHT}px`);

    scroller.scrollTop = 20 * ROW_HEIGHT;
    scroller.dispatchEvent(new Event('scroll'));
    await waitForFrame();
    await nextTick();

    const rows = wrapper.findAll('.row');

    expect(rows).toHaveLength(14);
    expect(rows[0].text()).toBe('Row 18');
    expect(rows[0].element.parentElement?.style.transform).toBe(`translate3d(0, ${18 * ROW_HEIGHT}px, 0)`);
  });
});
