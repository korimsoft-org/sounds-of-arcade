import type {SliceState} from 'korimsoft-slizz';
import type {Voice} from 'sounds-of-arcade-synth';
import {
  type EnvelopeSettings,
  initialSettings as initialEnvelope,
} from '../envelope-box/settings.ts';
import {delayWithinLimits, levelWithinLimits} from '../mixer/settings.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillator,
  toOscillator,
} from '../oscillator-box/settings.ts';
import type {RowId} from './row-id.ts';

// One voice of the sound: the oscillator with its pitch slide, shaped by the envelope.
export type RowSettings = {
  oscillator: OscillatorSettings;
  envelope: EnvelopeSettings;
  level: number;
  delay: number;
};

export type Row = RowSettings & {
  id: RowId;
};

export type Rows = SliceState<Row>;

const maxRowCount: number = 4;

export function openingRow(id: RowId): Row {
  return {
    id,
    oscillator: initialOscillator,
    envelope: initialEnvelope,
    level: 1,
    delay: 0,
  };
}

export function rowsOf(rows: Row[]): Rows {
  return {
    byId: Object.fromEntries(rows.map((row: Row) => [row.id, row])),
    allIds: rows.map((row: Row) => row.id),
  };
}

export function rowList(rows: Rows): Row[] {
  return rows.allIds.map((id: RowId) => rows.byId[id]);
}

export function withRowAdded(rows: Rows, row: Row): Rows {
  if (rows.allIds.length >= maxRowCount) {
    return rows;
  }

  return rowsOf([...rowList(rows), row]);
}

export function withRowRemoved(rows: Rows, id: RowId): Rows {
  if (rows.allIds.length <= 1 || !rows.allIds.includes(id)) {
    return rows;
  }

  return rowsOf(rowList(rows).filter((row: Row) => row.id !== id));
}

export function withLevel(row: Row, level: number): Row {
  return {...row, level: levelWithinLimits(level)};
}

export function withDelay(row: Row, seconds: number): Row {
  return {...row, delay: delayWithinLimits(seconds)};
}

export function toVoice(row: Row): Voice {
  return {
    oscillator: toOscillator(row.oscillator),
    envelope: row.envelope,
    level: row.level,
    delay: row.delay,
  };
}
