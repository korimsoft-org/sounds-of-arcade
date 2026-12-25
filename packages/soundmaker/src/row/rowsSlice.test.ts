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

const first: Row = openingRow('first');
const second: Row = openingRow('second');
const firstWithEnvelope: Row = {...first, envelope: initialEnvelope};
const secondWithEnvelope: Row = {...second, envelope: initialEnvelope};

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
    const rows: Rows = reduce(rowsOf([first]), rowAdded());
    const [, addedId]: string[] = rows.allIds;

    expect({addedId, rows}).toStrictEqual({
      addedId: expect.not.stringMatching(/^first$/),
      rows: rowsOf([first, openingRow(addedId)]),
    });
  });

  it('removes the row with the id', () => {
    expect(reduce(rowsOf([first, second]), rowRemoved('first'))).toStrictEqual(
      rowsOf([second]),
    );
  });

  it('sets the level of the named row only, pulled into 0 to 1', () => {
    expect(
      reduce(rowsOf([first, second]), levelSet({rowId: 'second', value: 3})),
    ).toStrictEqual(rowsOf([first, {...second, level: 1}]));
  });

  it('sets the delay of the named row only, pulled into 0 to 5 s', () => {
    expect(
      reduce(rowsOf([first, second]), delaySet({rowId: 'first', value: 9})),
    ).toStrictEqual(rowsOf([{...first, delay: 5}, second]));
  });

  it('mutes the named row only, keeping its level', () => {
    const louder: Row = {...second, level: 0.7};

    expect(
      reduce(
        rowsOf([first, louder]),
        muteSwitched({rowId: 'second', value: true}),
      ),
    ).toStrictEqual(rowsOf([first, {...louder, muted: true}]));
  });

  it('applies an oscillator box action to the named row only: a frequency set in the second row leaves the first', () => {
    const rows: Rows = reduce(
      rowsOf([first, second]),
      frequencySet({rowId: 'second', value: 220}),
    );

    expect([
      rows.byId.first.oscillator.frequency,
      rows.byId.second.oscillator.frequency,
    ]).toStrictEqual([first.oscillator.frequency, 220]);
  });

  it('applies a picked wave, which changes the settings in place, to the named row only', () => {
    const rows: Rows = reduce(
      rowsOf([first, second]),
      wavePicked({rowId: 'second', value: Wave.Noise}),
    );

    expect([
      rows.byId.first.oscillator.wave,
      rows.byId.second.oscillator.wave,
    ]).toStrictEqual([first.oscillator.wave, Wave.Noise]);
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
    const rows: Rows = rowsOf([{...first, envelope: null}]);

    expect(reduce(rows, sustainSet({rowId: 'first', value: 0.2}))).toBe(rows);
  });

  it('adds a tool to the named row only', () => {
    expect(
      reduce(
        rowsOf([first, second]),
        toolAdded({rowId: 'second', tool: Tool.Envelope}),
      ),
    ).toStrictEqual(rowsOf([first, secondWithEnvelope]));
  });

  it('removes a tool from the named row only', () => {
    expect(
      reduce(
        rowsOf([firstWithEnvelope, secondWithEnvelope]),
        toolRemoved({rowId: 'first', tool: Tool.Envelope}),
      ),
    ).toStrictEqual(rowsOf([{...first, envelope: null}, secondWithEnvelope]));
  });

  it('changes nothing for an action naming no row', () => {
    const rows: Rows = rowsOf([first]);

    expect(reduce(rows, frequencySet({rowId: 'third', value: 220}))).toBe(rows);
  });
});
