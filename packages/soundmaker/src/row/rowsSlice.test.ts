import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {
  EnvelopeStage,
  initialSettings as initialEnvelope,
} from '../envelope-box/settings.ts';
import {stageSecondsSet, sustainSet} from '../envelope-box/envelopeSlice.ts';
import {frequencySet, wavePicked} from '../oscillator-box/oscillatorSlice.ts';
import {Tool} from '../toolbox/tool.ts';
import {
  delaySet,
  levelSet,
  muteSwitched,
  rowAdded,
  rowRemoved,
  rowsSlice,
  toolAdded,
  toolRemoved,
} from './rowsSlice.ts';
import {type Row, type Rows, openingRow, rowsOf} from './settings.ts';

const reduce: typeof rowsSlice.reducer = rowsSlice.reducer;

const firstRow: Row = openingRow('first');
const secondRow: Row = openingRow('second');
const firstWithEnvelope: Row = {...firstRow, envelope: initialEnvelope};
const secondWithEnvelope: Row = {...secondRow, envelope: initialEnvelope};

describe('rowsSlice', () => {
  it('opens with one row at the opening values', () => {
    const rows: Rows = reduce(undefined, {type: 'init'});
    const [id]: string[] = rows.allIds;

    expect(rows).toStrictEqual(rowsOf([openingRow(id)]));
  });

  it('gives each opening its own row id', () => {
    expect(reduce(undefined, {type: 'init'}).allIds).not.toStrictEqual(
      reduce(undefined, {type: 'init'}).allIds,
    );
  });

  it('adds a row at the opening values, with an id of its own, at the end', () => {
    const rows: Rows = reduce(rowsOf([firstRow]), rowAdded());
    const [, addedId]: string[] = rows.allIds;

    expect({addedId, rows}).toStrictEqual({
      addedId: expect.not.stringMatching(/^first$/),
      rows: rowsOf([firstRow, openingRow(addedId)]),
    });
  });

  it('removes the row with the id', () => {
    expect(
      reduce(rowsOf([firstRow, secondRow]), rowRemoved('first')),
    ).toStrictEqual(rowsOf([secondRow]));
  });

  it('sets the level of the named row only, pulled into 0 to 1', () => {
    expect(
      reduce(
        rowsOf([firstRow, secondRow]),
        levelSet({rowId: 'second', value: 3}),
      ),
    ).toStrictEqual(rowsOf([firstRow, {...secondRow, level: 1}]));
  });

  it('sets the delay of the named row only, pulled into 0 to 5 s', () => {
    expect(
      reduce(
        rowsOf([firstRow, secondRow]),
        delaySet({rowId: 'first', value: 9}),
      ),
    ).toStrictEqual(rowsOf([{...firstRow, delay: 5}, secondRow]));
  });

  it('mutes the named row only, keeping its level', () => {
    const louder: Row = {...secondRow, level: 0.7};

    expect(
      reduce(
        rowsOf([firstRow, louder]),
        muteSwitched({rowId: 'second', value: true}),
      ),
    ).toStrictEqual(rowsOf([firstRow, {...louder, muted: true}]));
  });

  it('applies an oscillator box action to the named row only: a frequency set in the second row leaves the first', () => {
    const rows: Rows = reduce(
      rowsOf([firstRow, secondRow]),
      frequencySet({rowId: 'second', value: 220}),
    );

    expect([
      rows.byId.first.oscillator.frequency,
      rows.byId.second.oscillator.frequency,
    ]).toStrictEqual([firstRow.oscillator.frequency, 220]);
  });

  it('applies a picked wave, which changes the settings in place, to the named row only', () => {
    const rows: Rows = reduce(
      rowsOf([firstRow, secondRow]),
      wavePicked({rowId: 'second', value: Wave.Noise}),
    );

    expect([
      rows.byId.first.oscillator.wave,
      rows.byId.second.oscillator.wave,
    ]).toStrictEqual([firstRow.oscillator.wave, Wave.Noise]);
  });

  it('applies an envelope box action to the named row only', () => {
    const rows: Rows = reduce(
      rowsOf([firstWithEnvelope, secondWithEnvelope]),
      sustainSet({rowId: 'first', value: 0.2}),
    );

    expect([
      rows.byId.first.envelope?.sustain,
      rows.byId.second.envelope?.sustain,
    ]).toStrictEqual([0.2, initialEnvelope.sustain]);
  });

  it('applies an envelope stage action to the named row', () => {
    const rows: Rows = reduce(
      rowsOf([firstWithEnvelope]),
      stageSecondsSet({
        rowId: 'first',
        stage: EnvelopeStage.Attack,
        seconds: 2,
      }),
    );

    expect(rows.byId.first.envelope?.attack.seconds).toBe(2);
  });

  it('adds no envelope for an envelope box action when the row has none', () => {
    const rows: Rows = rowsOf([{...firstRow, envelope: null}]);

    expect(reduce(rows, sustainSet({rowId: 'first', value: 0.2}))).toBe(rows);
  });

  it('adds a tool to the named row only', () => {
    expect(
      reduce(
        rowsOf([firstRow, secondRow]),
        toolAdded({rowId: 'second', tool: Tool.Envelope}),
      ),
    ).toStrictEqual(rowsOf([firstRow, secondWithEnvelope]));
  });

  it('removes a tool from the named row only', () => {
    expect(
      reduce(
        rowsOf([firstWithEnvelope, secondWithEnvelope]),
        toolRemoved({rowId: 'first', tool: Tool.Envelope}),
      ),
    ).toStrictEqual(
      rowsOf([{...firstRow, envelope: null}, secondWithEnvelope]),
    );
  });

  it('changes nothing for an action naming no row', () => {
    const rows: Rows = rowsOf([firstRow]);

    expect(reduce(rows, frequencySet({rowId: 'third', value: 220}))).toBe(rows);
  });
});
