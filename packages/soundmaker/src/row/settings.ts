import type {SliceState} from 'korimsoft-slizz';
import {byId, byProperty, extractId, not} from 'korimsoft-tyfun';
import type {Adsr, Voice} from 'sounds-of-arcade-synth';
import {
  type EnvelopeSettings,
  envelopeWithinLimits,
  initialSettings as initialEnvelope,
} from '../envelope-box/settings.ts';
import {delayWithinLimits, levelWithinLimits} from '../mixer/settings.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillator,
  oscillatorWithinLimits,
  toOscillator,
  withSlideAdded,
  withSlideRemoved,
} from '../oscillator-box/settings.ts';
import {Tool} from '../toolbox/tool.ts';
import type {RowId} from './row-id.ts';

// One voice of the sound: the oscillator with its pitch slide, shaped by the envelope, which is null while the row has no envelope box.
export type RowSettings = {
  oscillator: OscillatorSettings;
  envelope: EnvelopeSettings | null;
  level: number;
  delay: number;
  muted: boolean;
};

export type Row = RowSettings & {
  id: RowId;
};

export type Rows = SliceState<Row>;

export const maxRowCount: number = 4;

const minRowCount: number = 1;

export const openingRowSettings: RowSettings = {
  oscillator: initialOscillator,
  envelope: null,
  level: 1,
  delay: 0,
  muted: false,
};

export function openingRow(id: RowId): Row {
  return {id, ...openingRowSettings};
}

export function toRowSettings(row: Row): RowSettings {
  return {
    oscillator: row.oscillator,
    envelope: row.envelope,
    level: row.level,
    delay: row.delay,
    muted: row.muted,
  };
}

export function rowsOf(rows: Row[]): Rows {
  return {
    byId: Object.fromEntries(rows.map((row: Row) => [row.id, row])),
    allIds: rows.map(extractId),
  };
}

export function rowList(rows: Rows): Row[] {
  return rows.allIds.map((id: RowId) => rows.byId[id]);
}

export function canAddRow(rows: Rows): boolean {
  return rows.allIds.length < maxRowCount;
}

export function canRemoveRow(rows: Rows): boolean {
  return rows.allIds.length > minRowCount;
}

export function withRowAdded(rows: Rows, row: Row): Rows {
  if (!canAddRow(rows)) {
    return rows;
  }

  return rowsOf([...rowList(rows), row]);
}

export function withRowRemoved(rows: Rows, id: RowId): Rows {
  if (!canRemoveRow(rows) || !rows.allIds.includes(id)) {
    return rows;
  }

  return rowsOf(rowList(rows).filter(not(byId(id))));
}

export function withLevel(row: Row, level: number): Row {
  return {...row, level: levelWithinLimits(level)};
}

export function withDelay(row: Row, seconds: number): Row {
  return {...row, delay: delayWithinLimits(seconds)};
}

export function hasTool(row: Row, tool: Tool): boolean {
  switch (tool) {
    case Tool.Pitch:
      return row.oscillator.slide !== null;
    case Tool.Envelope:
      return row.envelope !== null;
  }
}

export function withTool(row: Row, tool: Tool): Row {
  switch (tool) {
    case Tool.Pitch:
      return {...row, oscillator: withSlideAdded(row.oscillator)};
    case Tool.Envelope:
      return {...row, envelope: row.envelope ?? initialEnvelope};
  }
}

export function withoutTool(row: Row, tool: Tool): Row {
  switch (tool) {
    case Tool.Pitch:
      return {...row, oscillator: withSlideRemoved(row.oscillator)};
    case Tool.Envelope:
      return {...row, envelope: null};
  }
}

export function rowWithinLimits(settings: RowSettings): RowSettings {
  return {
    ...settings,
    oscillator: oscillatorWithinLimits(settings.oscillator),
    envelope:
      settings.envelope === null
        ? null
        : envelopeWithinLimits(settings.envelope),
    level: levelWithinLimits(settings.level),
    delay: delayWithinLimits(settings.delay),
  };
}

export function audibleRows(rows: Row[]): Row[] {
  return rows.filter(byProperty('muted', false));
}

// Without an envelope the tone stands at full level and stops at its length.
const flatEnvelope: EnvelopeSettings = {
  attack: {seconds: 0, bend: 0},
  decay: {seconds: 0, bend: 0},
  sustain: 1,
  release: {seconds: 0, bend: 0},
};

function toAdsr(row: Row): Adsr {
  return {...(row.envelope ?? flatEnvelope), gate: row.oscillator.length};
}

export function toVoice(row: Row): Voice {
  return {
    oscillator: toOscillator(row.oscillator),
    envelope: toAdsr(row),
    level: row.level,
    delay: row.delay,
  };
}
