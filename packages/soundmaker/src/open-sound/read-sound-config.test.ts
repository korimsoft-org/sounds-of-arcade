import {describe, expect, it} from '@jest/globals';
import {initialCompressor} from '../compressor-box/settings.ts';
import {initialSettings as initialEnvelope} from '../envelope-box/settings.ts';
import {type RowSettings, openingRow, toRowSettings} from '../row/settings.ts';
import type {OscillatorSettings} from '../oscillator-box/settings.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
  toConfigJson,
} from '../save-export/sound-config.ts';
import {SampleRate} from '../sound/sampleRateSlice.ts';
import {type SoundConfigReading, readSoundConfig} from './read-sound-config.ts';

const row: RowSettings = {
  ...toRowSettings(openingRow('first')),
  envelope: initialEnvelope,
};

const jump: SoundConfig = {
  format: soundConfigFormat,
  version: soundConfigVersion,
  name: 'jump',
  rows: [
    row,
    {
      ...row,
      oscillator: {
        ...row.oscillator,
        slide: {frequency: 55, seconds: 0.08, bend: 1},
      },
      envelope: null,
      level: 0.5,
      delay: 0.25,
      muted: true,
    },
  ],
  masterLevel: 0.8,
  compressor: {...initialCompressor, active: true},
  sampleRate: SampleRate.Hz44100,
};

function readChanged(changes: object): SoundConfigReading {
  return readSoundConfig(JSON.stringify({...jump, ...changes}));
}

function readSecondRow(changes: object): SoundConfigReading {
  return readChanged({rows: [row, {...row, ...changes}]});
}

function readOscillator(changes: object): SoundConfigReading {
  return readChanged({
    rows: [{...row, oscillator: {...row.oscillator, ...changes}}],
  });
}

describe('readSoundConfig', () => {
  it('reads an exported config back as it was', () => {
    expect(readSoundConfig(toConfigJson(jump))).toStrictEqual({
      config: jump,
      refusal: null,
    });
  });

  it.each([
    {text: 'RIFF'},
    {text: 'null'},
    {text: '[]'},
    {text: '{"version": 6}'},
    {text: '{"format": "other", "version": 3}'},
  ])('refuses $text as not a soundmaker file', ({text}: {text: string}) => {
    expect(readSoundConfig(text)).toStrictEqual({
      config: null,
      refusal: 'This is not a soundmaker file',
    });
  });

  it.each([
    {
      version: 3,
      refusal: 'This file has version 3; only versions 6 and 7 can be opened',
    },
    {
      version: 8,
      refusal: 'This file has version 8; only versions 6 and 7 can be opened',
    },
    {
      version: '6',
      refusal: 'This file has version "6"; only versions 6 and 7 can be opened',
    },
    {version: undefined, refusal: 'The file has no version'},
  ])(
    'refuses the version $version: $refusal',
    ({version, refusal}: {version: unknown; refusal: string}) => {
      expect(readChanged({version}).refusal).toBe(refusal);
    },
  );

  it.each([
    {changes: {name: undefined}, refusal: 'The file has no name'},
    {
      changes: {name: 5},
      refusal: 'The file has a wrong name: it is not a text',
    },
    {changes: {rows: undefined}, refusal: 'The file has no rows'},
    {changes: {rows: 'two'}, refusal: 'The file has no list of rows'},
    {changes: {rows: []}, refusal: 'The file has no rows'},
    {
      changes: {rows: [row, row, row, row, row]},
      refusal: 'The file has 5 rows; at most 4 can be opened',
    },
    {changes: {rows: [row, 7]}, refusal: 'Row 2 is not a group of values'},
    {
      changes: {masterLevel: undefined},
      refusal: 'The file has no master level',
    },
    {
      changes: {compressor: []},
      refusal: 'The file has a wrong compressor: it is not a group of values',
    },
    {
      changes: {compressor: {...initialCompressor, ratio: undefined}},
      refusal: 'The compressor has no ratio',
    },
    {
      changes: {sampleRate: 48000},
      refusal: 'The file has a wrong sample rate: it is not one of the choices',
    },
  ])(
    'refuses a file with a missing or wrong part: $refusal',
    ({changes, refusal}: {changes: object; refusal: string}) => {
      expect(readChanged(changes)).toStrictEqual({config: null, refusal});
    },
  );

  it.each([
    {changes: {delay: undefined}, refusal: 'Row 2 has no delay'},
    {changes: {envelope: undefined}, refusal: 'Row 2 has no envelope'},
    {
      changes: {oscillator: {...row.oscillator, slide: undefined}},
      refusal: 'Row 2 has no slide',
    },
    {
      changes: {oscillator: {...row.oscillator, length: undefined}},
      refusal: 'Row 2 has no length',
    },
    {
      changes: {level: '1'},
      refusal: 'Row 2 has a wrong level: it is not a number',
    },
    {
      changes: {muted: 0},
      refusal: 'Row 2 has a wrong mute: it is not true or false',
    },
    {
      changes: {oscillator: {...row.oscillator, wave: 'pulse'}},
      refusal: 'Row 2 has a wrong wave: it is not one of the choices',
    },
    {
      changes: {envelope: {...initialEnvelope, decay: {seconds: 1}}},
      refusal: 'Row 2 has no decay bend',
    },
    {
      changes: {level: undefined, delay: undefined},
      refusal: 'Row 2 has no level',
    },
  ])(
    'names the row and its first missing or wrong value: $refusal',
    ({changes, refusal}: {changes: object; refusal: string}) => {
      expect(readSecondRow(changes)).toStrictEqual({config: null, refusal});
    },
  );

  it('refuses a lower frequency bound above the upper one', () => {
    expect(readOscillator({range: {lower: 500, upper: 400}}).refusal).toBe(
      'Row 1 has a lower frequency bound above the upper one',
    );
  });

  it('pulls numbers outside their ranges to the nearest end, and rounds the seed', () => {
    const reading: SoundConfigReading = readChanged({
      rows: [
        {
          oscillator: {
            ...row.oscillator,
            frequency: 90,
            range: {lower: 100, upper: 30000},
            amplitude: 2,
            phase: -1,
            duty: 3,
            seed: 2.5,
            length: 9,
            slide: {frequency: 50, seconds: 9, bend: 0},
          },
          envelope: {...initialEnvelope, sustain: 4},
          level: 7,
          delay: -2,
          muted: false,
        },
      ],
      masterLevel: 7,
      compressor: {...initialCompressor, ratio: 30},
    });

    expect(reading.config).toStrictEqual({
      ...jump,
      rows: [
        {
          oscillator: {
            ...row.oscillator,
            frequency: 100,
            range: {lower: 100, upper: 20000},
            amplitude: 1,
            phase: 0,
            duty: 1,
            seed: 3,
            length: 5,
            slide: {frequency: 100, seconds: 5, bend: 0},
          },
          envelope: {...initialEnvelope, sustain: 1},
          level: 1,
          delay: 0,
          muted: false,
        },
      ],
      masterLevel: 1,
      compressor: {...initialCompressor, ratio: 20},
    });
  });

  it('reads a version 6 file, its gate as the length and its switched-off slide as none', () => {
    const {length, ...oscillator}: OscillatorSettings = {
      ...row.oscillator,
      length: 0.7,
    };

    expect(
      readChanged({
        version: 6,
        rows: [
          {
            ...row,
            oscillator: {
              ...oscillator,
              slide: {active: false, frequency: 110, seconds: 0.1, bend: 1},
            },
            envelope: {...initialEnvelope, gate: length},
          },
        ],
      }),
    ).toStrictEqual({
      config: {
        ...jump,
        rows: [{...row, oscillator: {...oscillator, length: 0.7, slide: null}}],
      },
      refusal: null,
    });
  });

  it('ignores values it does not know', () => {
    expect(
      readChanged({
        author: 'someone',
        rows: jump.rows.map((known: RowSettings) => ({...known, pan: 1})),
      }).config,
    ).toStrictEqual(jump);
  });
});
