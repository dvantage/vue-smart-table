import { describe, expect, it } from 'vitest';
import Sort from '../src/common/sort';
import Sorter from '../src/common/sorter';

describe('Sorter', () => {
  it('cycles from no sort to ascending, descending and back', () => {
    const sorter = new Sorter();

    sorter.init();

    expect([sorter.sort(), sorter.sort(), sorter.sort(), sorter.sort()]).toEqual(['ASC', 'DESC', null, 'ASC']);
  });

  it('continues from the direction it starts with', () => {
    const sorter = new Sorter();

    sorter.init('DESC');

    expect([sorter.sort(), sorter.sort()]).toEqual([null, 'ASC']);
  });
});

describe('Sort', () => {
  it('accepts only ASC and DESC as a direction', () => {
    const directions = ['ASC', 'DESC', 'asc', null];

    expect(directions.map((direction) => Sort.checkValidDir(direction))).toEqual([true, true, false, false]);
  });
});
