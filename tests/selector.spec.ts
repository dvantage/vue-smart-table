import { describe, expect, it, vi } from 'vitest';
import Selector from '../src/common/selector';

const createRows = () => [{ id: 1 }, { id: 2 }, { id: 3 }];

describe('Selector', () => {
  it('selects every row of the source and reports the selection', () => {
    const rows = createRows();
    const afterSelect = vi.fn();
    const selector = new Selector({ source: rows, afterSelect });

    selector.toggleSelectAll(true);

    expect(selector.length).toBe(3);
    expect(rows.every((row) => selector.checkSelect(row))).toBe(true);
    expect(afterSelect).toHaveBeenLastCalledWith(rows);
  });

  it('clears the selection', () => {
    const rows = createRows();
    const selector = new Selector({ source: rows });

    selector.toggleSelectAll(true);
    selector.toggleSelectAll(false);

    expect(selector.length).toBe(0);
    expect(rows.some((row) => selector.checkSelect(row))).toBe(false);
  });

  it('adds and removes single rows', () => {
    const rows = createRows();
    const selector = new Selector({ source: rows });

    selector.toggleSelect(true, rows[0]);
    selector.toggleSelect(true, rows[2]);
    selector.toggleSelect(false, rows[0]);

    expect(selector.selected).toEqual([rows[2]]);
    expect(selector.checkSelect(rows[0])).toBe(false);
    expect(selector.checkSelect(rows[2])).toBe(true);
  });

  it('takes a selection passed from outside', () => {
    const rows = createRows();
    const selector = new Selector({ source: rows });

    selector.setSelected([rows[1]]);

    expect(selector.checkSelect(rows[1])).toBe(true);
    expect(selector.checkSelect(rows[0])).toBe(false);
  });
});
