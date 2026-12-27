import {describe, expect, it} from '@jest/globals';
import {initialSettings as initialEnvelope} from '../envelope-box/settings.ts';
import {
  type Voice,
  Wave,
  oscillator,
  renderSound,
} from 'sounds-of-arcade-synth';
import {Tool} from '../toolbox/tool.ts';
import {initialSettings as initialOscillator} from '../oscillator-box/settings.ts';
import {
  type Row,
  type RowSettings,
  type Rows,
  audibleRows,
  canAddRow,
  canRemoveRow,
  hasTool,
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
  withTool,
  withoutTool,
} from './settings.ts';

describe('openingRow', () => {
  it('gives a row with the given id, the oscillator box alone at its opening values, level 1, delay 0 and not muted', () => {
    expect(openingRow('first')).toStrictEqual({
      id: 'first',
      oscillator: initialOscillator,
      envelope: null,
      level: 1,
      delay: 0,
      muted: false,
    });
  });
});

describe('rowsOf', () => {
  it('holds the rows by their ids, in their order', () => {
    const firstRow: Row = openingRow('first');
    const secondRow: Row = openingRow('second');

    expect(rowsOf([firstRow, secondRow])).toStrictEqual({
      byId: {first: firstRow, second: secondRow},
      allIds: ['first', 'second'],
    });
  });
});

describe('rowList', () => {
  it('gives the rows in their order', () => {
    const firstRow: Row = openingRow('first');
    const secondRow: Row = openingRow('second');

    expect(rowList(rowsOf([secondRow, firstRow]))).toStrictEqual([
      secondRow,
      firstRow,
    ]);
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
    const firstRow: Row = openingRow('first');
    const secondRow: Row = openingRow('second');

    expect(withRowAdded(rowsOf([firstRow]), secondRow)).toStrictEqual(
      rowsOf([firstRow, secondRow]),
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
    const firstRow: Row = openingRow('first');
    const secondRow: Row = openingRow('second');

    expect(
      withRowRemoved(rowsOf([firstRow, secondRow]), 'first'),
    ).toStrictEqual(rowsOf([secondRow]));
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
    {level: 0.4, storedLevel: 0.4},
    {level: 1.5, storedLevel: 1},
    {level: -0.5, storedLevel: 0},
  ])('sets the level $level as $storedLevel', ({level, storedLevel}) => {
    expect(withLevel(openingRow('first'), level).level).toBe(storedLevel);
  });
});

describe('withDelay', () => {
  it.each([
    {seconds: 0.25, storedDelay: 0.25},
    {seconds: 6, storedDelay: 5},
    {seconds: -1, storedDelay: 0},
  ])(
    'sets the delay $seconds s as $storedDelay s',
    ({seconds, storedDelay}) => {
      expect(withDelay(openingRow('first'), seconds).delay).toBe(storedDelay);
    },
  );
});

describe('audibleRows', () => {
  it('leaves out the muted rows, keeping the order of the others', () => {
    const firstRow: Row = openingRow('first');
    const secondRow: Row = {...openingRow('second'), muted: true};
    const thirdRow: Row = openingRow('third');

    expect(audibleRows([firstRow, secondRow, thirdRow])).toStrictEqual([
      firstRow,
      thirdRow,
    ]);
  });
});

describe('toVoice', () => {
  it('gives the synth voice of the row: its envelope with the length of the tone as the gate, its level and delay, and an oscillator that plays its settings (a 1 Hz sine with phase 0.25 and amplitude 0.5 gives 0.5 at t = 0)', () => {
    const row: Row = {
      ...openingRow('first'),
      oscillator: {
        ...initialOscillator,
        wave: Wave.Sine,
        frequency: 1,
        phase: 0.25,
        amplitude: 0.5,
        length: 0.7,
      },
      envelope: initialEnvelope,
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
      envelope: {...initialEnvelope, gate: 0.7},
      level: 0.5,
      delay: 0.25,
      start: 0.5,
    });
  });
});

describe('toVoice of a row without an envelope', () => {
  it('holds the tone at full level and stops it at its length: a high square of 0.01 s at 1000 Hz is ten samples of 1', () => {
    const row: Row = {
      ...openingRow('first'),
      oscillator: {
        ...initialOscillator,
        wave: Wave.Square,
        duty: 1,
        amplitude: 1,
        length: 0.01,
      },
      envelope: null,
      level: 1,
      delay: 0,
    };

    expect(
      Array.from(renderSound({voices: [toVoice(row)], masterLevel: 1}, 1000)),
    ).toStrictEqual(Array.from({length: 10}, () => 1));
  });
});

describe('the tools of a row', () => {
  const plainRow: Row = {
    ...openingRow('first'),
    oscillator: {...initialOscillator, slide: null},
    envelope: null,
  };

  it.each([
    {tool: Tool.Pitch, tools: [true, false]},
    {tool: Tool.Envelope, tools: [false, true]},
  ])('gives a row the $tool alone when it is added', ({tool, tools}) => {
    const row: Row = withTool(plainRow, tool);

    expect([
      hasTool(row, Tool.Pitch),
      hasTool(row, Tool.Envelope),
    ]).toStrictEqual(tools);
  });

  it.each([{tool: Tool.Pitch}, {tool: Tool.Envelope}])(
    'is as before once the added $tool is removed',
    ({tool}) => {
      expect(withoutTool(withTool(plainRow, tool), tool)).toStrictEqual(
        plainRow,
      );
    },
  );

  it('keeps the envelope that is there when one is added', () => {
    const row: Row = {
      ...plainRow,
      envelope: {...initialEnvelope, sustain: 0.2},
    };

    expect(withTool(row, Tool.Envelope)).toStrictEqual(row);
  });
});

describe('toRowSettings', () => {
  it('leaves the id of the row out', () => {
    expect(
      toRowSettings({
        ...openingRow('first'),
        oscillator: initialOscillator,
        envelope: initialEnvelope,
        level: 0.3,
        delay: 0,
        muted: false,
      }),
    ).toStrictEqual({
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
        envelope: {...initialEnvelope, sustain: 9},
        level: 7,
        delay: 9,
      }),
    ).toStrictEqual({
      ...settings,
      oscillator: {...settings.oscillator, amplitude: 1},
      envelope: {...initialEnvelope, sustain: 1},
      level: 1,
      delay: 5,
    });
  });
});
