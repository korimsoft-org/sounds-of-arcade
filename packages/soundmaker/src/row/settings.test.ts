import {describe, expect, it} from '@jest/globals';
import {initialSettings as initialEnvelope} from '../envelope-box/settings.ts';
import {type Voice, Wave, oscillator} from 'sounds-of-arcade-synth';
import {initialSettings as initialOscillator} from '../oscillator-box/settings.ts';
import {
  type Row,
  type RowSettings,
  type Rows,
  audibleRows,
  canAddRow,
  canRemoveRow,
  openingRow,
  openingRowSettings,
  rowList,
  rowWithinLimits,
  toRowSettings,
  rowsOf,
  toVoice,
  withDelay,
  withLevel,
  withRowAdded,
  withRowRemoved,
} from './settings.ts';

describe('openingRow', () => {
  it('gives a row with the given id, the boxes opening values, level 1, delay 0 and not muted', () => {
    expect(openingRow('first')).toStrictEqual({
      id: 'first',
      oscillator: initialOscillator,
      envelope: initialEnvelope,
      level: 1,
      delay: 0,
      muted: false,
    });
  });
});

describe('rowsOf', () => {
  it('holds the rows by their ids, in their order', () => {
    const first: Row = openingRow('first');
    const second: Row = openingRow('second');

    expect(rowsOf([first, second])).toStrictEqual({
      byId: {first, second},
      allIds: ['first', 'second'],
    });
  });
});

describe('rowList', () => {
  it('gives the rows in their order', () => {
    const first: Row = openingRow('first');
    const second: Row = openingRow('second');

    expect(rowList(rowsOf([second, first]))).toStrictEqual([second, first]);
  });
});

function rowsWithIds(ids: string[]): Rows {
  return rowsOf(ids.map((id: string) => openingRow(id)));
}

describe('canAddRow', () => {
  it.each([
    {ids: ['a'], canAdd: true},
    {ids: ['a', 'b', 'c'], canAdd: true},
    {ids: ['a', 'b', 'c', 'd'], canAdd: false},
  ])('gives $canAdd for $ids.length rows', ({ids, canAdd}) => {
    expect(canAddRow(rowsWithIds(ids))).toBe(canAdd);
  });
});

describe('canRemoveRow', () => {
  it.each([
    {ids: ['a'], canRemove: false},
    {ids: ['a', 'b'], canRemove: true},
    {ids: ['a', 'b', 'c', 'd'], canRemove: true},
  ])('gives $canRemove for $ids.length rows', ({ids, canRemove}) => {
    expect(canRemoveRow(rowsWithIds(ids))).toBe(canRemove);
  });
});

describe('withRowAdded', () => {
  it('adds the row at the end', () => {
    const first: Row = openingRow('first');
    const second: Row = openingRow('second');

    expect(withRowAdded(rowsOf([first]), second)).toStrictEqual(
      rowsOf([first, second]),
    );
  });

  it('adds no fifth row', () => {
    const fourRows: Rows = rowsOf(
      ['a', 'b', 'c', 'd'].map((id: string) => openingRow(id)),
    );

    expect(withRowAdded(fourRows, openingRow('e'))).toBe(fourRows);
  });
});

describe('withRowRemoved', () => {
  it('removes the row with the id', () => {
    const first: Row = openingRow('first');
    const second: Row = openingRow('second');

    expect(withRowRemoved(rowsOf([first, second]), 'first')).toStrictEqual(
      rowsOf([second]),
    );
  });

  it('keeps the only row', () => {
    const onlyRow: Rows = rowsOf([openingRow('first')]);

    expect(withRowRemoved(onlyRow, 'first')).toBe(onlyRow);
  });

  it('changes nothing for an id of no row', () => {
    const rows: Rows = rowsOf([openingRow('first'), openingRow('second')]);

    expect(withRowRemoved(rows, 'third')).toBe(rows);
  });
});

describe('withLevel', () => {
  it.each([
    {level: 0.4, set: 0.4},
    {level: 1.5, set: 1},
    {level: -0.5, set: 0},
  ])('sets the level $level as $set', ({level, set}) => {
    expect(withLevel(openingRow('first'), level).level).toBe(set);
  });
});

describe('withDelay', () => {
  it.each([
    {seconds: 0.25, set: 0.25},
    {seconds: 6, set: 5},
    {seconds: -1, set: 0},
  ])('sets the delay $seconds s as $set s', ({seconds, set}) => {
    expect(withDelay(openingRow('first'), seconds).delay).toBe(set);
  });
});

describe('audibleRows', () => {
  it('leaves out the muted rows, keeping the order of the others', () => {
    const first: Row = openingRow('first');
    const second: Row = {...openingRow('second'), muted: true};
    const third: Row = openingRow('third');

    expect(audibleRows([first, second, third])).toStrictEqual([first, third]);
  });
});

describe('toVoice', () => {
  it('gives the synth voice of the row: its envelope, level and delay, and an oscillator that plays its settings (a 1 Hz sine with phase 0.25 and amplitude 0.5 gives 0.5 at t = 0)', () => {
    const row: Row = {
      ...openingRow('first'),
      oscillator: {
        ...initialOscillator,
        wave: Wave.Sine,
        frequency: 1,
        phase: 0.25,
        amplitude: 0.5,
      },
      level: 0.5,
      delay: 0.25,
    };

    const voice: Voice = toVoice(row);

    expect({
      envelope: voice.envelope,
      level: voice.level,
      delay: voice.delay,
      start: oscillator(voice.oscillator)(0),
    }).toStrictEqual({
      envelope: row.envelope,
      level: 0.5,
      delay: 0.25,
      start: 0.5,
    });
  });
});

describe('toRowSettings', () => {
  it('leaves the id of the row out', () => {
    expect(toRowSettings({...openingRow('first'), level: 0.3})).toStrictEqual({
      oscillator: initialOscillator,
      envelope: initialEnvelope,
      level: 0.3,
      delay: 0,
      muted: false,
    });
  });
});

describe('rowWithinLimits', () => {
  it('pulls the level into 0 to 1, the delay into 0 to 5 s, and the values of the oscillator and the envelope into their ranges', () => {
    const settings: RowSettings = openingRowSettings;

    expect(
      rowWithinLimits({
        ...settings,
        oscillator: {...settings.oscillator, amplitude: 2},
        envelope: {...settings.envelope, gate: 9},
        level: 7,
        delay: 9,
      }),
    ).toStrictEqual({
      ...settings,
      oscillator: {...settings.oscillator, amplitude: 1},
      envelope: {...settings.envelope, gate: 5},
      level: 1,
      delay: 5,
    });
  });
});
