import type {Interval} from 'korimsoft-korimath';
import {type Stage, Wave} from 'sounds-of-arcade-synth';
import {
  type CompressorSettings,
  compressorWithinLimits,
} from '../compressor-box/settings.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {levelWithinLimits} from '../mixer/settings.ts';
import type {
  OscillatorSettings,
  PitchSlide,
} from '../oscillator-box/settings.ts';
import {
  type RowSettings,
  maxRowCount,
  rowWithinLimits,
} from '../row/settings.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
} from '../save-export/sound-config.ts';
import {convertVersion6} from './convert-version-6.ts';
import {type JsonObject, isJsonObject} from './json-object.ts';
import {SampleRate} from '../sound/sampleRateSlice.ts';

export type SoundConfigReading =
  {config: SoundConfig; refusal: null} | {config: null; refusal: string};

export const notASoundmakerFile: string = 'This is not a soundmaker file';

// The owner starts every message about one of the values, as in "Row 2 has no delay".
type ValueGroup = {
  owner: string;
  values: JsonObject;
};

class RefusedFile extends Error {}

function readValue(group: ValueGroup, key: string, label: string): unknown {
  const value: unknown = group.values[key];
  if (value === undefined) {
    throw new RefusedFile(`${group.owner} has no ${label}`);
  }
  return value;
}

function wrongValue(
  group: ValueGroup,
  label: string,
  reason: string,
): RefusedFile {
  return new RefusedFile(`${group.owner} has a wrong ${label}: ${reason}`);
}

function readNumber(group: ValueGroup, key: string, label: string): number {
  const value: unknown = readValue(group, key, label);
  if (typeof value !== 'number') {
    throw wrongValue(group, label, 'it is not a number');
  }
  return value;
}

function readText(group: ValueGroup, key: string, label: string): string {
  const value: unknown = readValue(group, key, label);
  if (typeof value !== 'string') {
    throw wrongValue(group, label, 'it is not a text');
  }
  return value;
}

function readSwitch(group: ValueGroup, key: string, label: string): boolean {
  const value: unknown = readValue(group, key, label);
  if (typeof value !== 'boolean') {
    throw wrongValue(group, label, 'it is not true or false');
  }
  return value;
}

function readChoice<T>(
  group: ValueGroup,
  key: string,
  label: string,
  choices: T[],
): T {
  const value: unknown = readValue(group, key, label);
  const choice: T | undefined = choices.find(
    (candidate: T): boolean => candidate === value,
  );
  if (choice === undefined) {
    throw wrongValue(group, label, 'it is not one of the choices');
  }
  return choice;
}

function readGroup(group: ValueGroup, key: string, label: string): ValueGroup {
  const value: unknown = readValue(group, key, label);
  if (!isJsonObject(value)) {
    throw wrongValue(group, label, 'it is not a group of values');
  }
  return {owner: group.owner, values: value};
}

function readRange(oscillator: ValueGroup): Interval {
  const range: ValueGroup = readGroup(oscillator, 'range', 'frequency range');
  const lower: number = readNumber(range, 'lower', 'lower frequency bound');
  const upper: number = readNumber(range, 'upper', 'upper frequency bound');
  if (lower > upper) {
    throw new RefusedFile(
      `${range.owner} has a lower frequency bound above the upper one`,
    );
  }
  return {lower, upper};
}

function readSlide(oscillator: ValueGroup): PitchSlide | null {
  if (oscillator.values.slide === null) {
    return null;
  }
  const slide: ValueGroup = readGroup(oscillator, 'slide', 'slide');
  return {
    frequency: readNumber(slide, 'frequency', 'slide frequency'),
    seconds: readNumber(slide, 'seconds', 'slide time'),
    bend: readNumber(slide, 'bend', 'slide bend'),
  };
}

function readOscillator(row: ValueGroup): OscillatorSettings {
  const oscillator: ValueGroup = readGroup(row, 'oscillator', 'oscillator');
  return {
    wave: readChoice(oscillator, 'wave', 'wave', Object.values(Wave)),
    frequency: readNumber(oscillator, 'frequency', 'frequency'),
    range: readRange(oscillator),
    amplitude: readNumber(oscillator, 'amplitude', 'amplitude'),
    phase: readNumber(oscillator, 'phase', 'phase'),
    duty: readNumber(oscillator, 'duty', 'duty'),
    seed: readNumber(oscillator, 'seed', 'seed'),
    length: readNumber(oscillator, 'length', 'length'),
    slide: readSlide(oscillator),
  };
}

function readStage(envelope: ValueGroup, name: string): Stage {
  const stage: ValueGroup = readGroup(envelope, name, name);
  return {
    seconds: readNumber(stage, 'seconds', `${name} time`),
    bend: readNumber(stage, 'bend', `${name} bend`),
  };
}

function readEnvelope(row: ValueGroup): EnvelopeSettings | null {
  if (row.values.envelope === null) {
    return null;
  }
  const envelope: ValueGroup = readGroup(row, 'envelope', 'envelope');
  return {
    attack: readStage(envelope, 'attack'),
    decay: readStage(envelope, 'decay'),
    sustain: readNumber(envelope, 'sustain', 'sustain level'),
    release: readStage(envelope, 'release'),
  };
}

function readRow(value: unknown, index: number): RowSettings {
  const owner: string = `Row ${index + 1}`;
  if (!isJsonObject(value)) {
    throw new RefusedFile(`${owner} is not a group of values`);
  }

  const row: ValueGroup = {owner, values: value};
  return rowWithinLimits({
    oscillator: readOscillator(row),
    envelope: readEnvelope(row),
    level: readNumber(row, 'level', 'level'),
    delay: readNumber(row, 'delay', 'delay'),
    muted: readSwitch(row, 'muted', 'mute'),
  });
}

function readRows(file: ValueGroup): RowSettings[] {
  const rows: unknown = readValue(file, 'rows', 'rows');
  if (!Array.isArray(rows)) {
    throw new RefusedFile(`${file.owner} has no list of rows`);
  }
  if (rows.length === 0) {
    throw new RefusedFile(`${file.owner} has no rows`);
  }
  if (rows.length > maxRowCount) {
    throw new RefusedFile(
      `${file.owner} has ${rows.length} rows; at most ${maxRowCount} can be opened`,
    );
  }
  return rows.map(readRow);
}

function readCompressor(file: ValueGroup): CompressorSettings {
  const compressor: ValueGroup = {
    ...readGroup(file, 'compressor', 'compressor'),
    owner: 'The compressor',
  };
  return compressorWithinLimits({
    active: readSwitch(compressor, 'active', 'switch'),
    threshold: readNumber(compressor, 'threshold', 'threshold'),
    ratio: readNumber(compressor, 'ratio', 'ratio'),
    attack: readNumber(compressor, 'attack', 'attack time'),
    release: readNumber(compressor, 'release', 'release time'),
    makeupGain: readNumber(compressor, 'makeupGain', 'makeup gain'),
  });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error: unknown) {
    throw new RefusedFile(notASoundmakerFile, {cause: error});
  }
}

function readConfig(text: string): SoundConfig {
  const json: unknown = parseJson(text);
  if (!isJsonObject(json) || json.format !== soundConfigFormat) {
    throw new RefusedFile(notASoundmakerFile);
  }

  const version: unknown = readValue(
    {owner: 'The file', values: json},
    'version',
    'version',
  );
  if (version !== soundConfigVersion && version !== 6) {
    throw new RefusedFile(
      `This file has version ${JSON.stringify(version)}; only versions 6 and ${soundConfigVersion} can be opened`,
    );
  }

  const file: ValueGroup = {
    owner: 'The file',
    values: version === 6 ? convertVersion6(json) : json,
  };
  return {
    format: soundConfigFormat,
    version: soundConfigVersion,
    name: readText(file, 'name', 'name'),
    rows: readRows(file),
    masterLevel: levelWithinLimits(
      readNumber(file, 'masterLevel', 'master level'),
    ),
    compressor: readCompressor(file),
    sampleRate: readChoice(
      file,
      'sampleRate',
      'sample rate',
      Object.values(SampleRate),
    ),
  };
}

export function readSoundConfig(text: string): SoundConfigReading {
  try {
    return {config: readConfig(text), refusal: null};
  } catch (error: unknown) {
    if (error instanceof RefusedFile) {
      return {config: null, refusal: error.message};
    }
    throw error;
  }
}
