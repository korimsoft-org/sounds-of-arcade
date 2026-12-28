import {describe, expect, it} from '@jest/globals';
import type {SliceState} from 'korimsoft-slizz';
import {itemsOf, sliceStateOf, withoutItems} from './slice-state.ts';

type Fruit = {id: string; name: string};

const pear: Fruit = {id: 'b', name: 'Pear'};
const apple: Fruit = {id: 'a', name: 'Apple'};

const fruits: SliceState<Fruit> = {
  byId: {a: apple, b: pear},
  allIds: ['b', 'a'],
};

describe('sliceStateOf', () => {
  it('stores the items by their ids, in the given order', () => {
    expect(sliceStateOf([pear, apple])).toStrictEqual(fruits);
  });
});

describe('itemsOf', () => {
  it('gives the items in the order of allIds', () => {
    expect(itemsOf(fruits)).toStrictEqual([pear, apple]);
  });
});

describe('withoutItems', () => {
  it('removes the items asked for and keeps the others', () => {
    expect(
      withoutItems(fruits, (fruit: Fruit) => fruit.id === pear.id),
    ).toStrictEqual({byId: {a: apple}, allIds: ['a']});
  });
});
