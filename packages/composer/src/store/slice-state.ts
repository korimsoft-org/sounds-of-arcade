import type {SliceState} from 'korimsoft-slizz';

type Identified = {id: string};

export function sliceStateOf<T extends Identified>(items: T[]): SliceState<T> {
  return {
    byId: Object.fromEntries(items.map((item: T) => [item.id, item])),
    allIds: items.map(({id}: T) => id),
  };
}

export function itemsOf<T>({byId, allIds}: SliceState<T>): T[] {
  return allIds.map((id: string) => byId[id]);
}
