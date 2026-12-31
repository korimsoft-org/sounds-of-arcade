import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import type {BarRange} from '../playback/song-column.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import type {SongColumn} from '../track/track.ts';
import {canFillBars, fillStarts} from './bar-fill.ts';
import type {Block, SongSize} from './block.ts';
import {type Pattern} from './pattern.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};
const sixBarSong: SongSize = {columnsPerBar: 16, barCount: 6};

const twoBarVerse: Pattern = aPattern({
  id: 'verse',
  beatCount: 8,
  timeSignature: fourFour,
});

const twoBeatFill: Pattern = aPattern({
  id: 'fill',
  beatCount: 2,
  timeSignature: fourFour,
});

function verseInBar(bar: number): Block {
  return {id: `verse-${bar}`, patternId: 'verse', bar, position: 0};
}

describe('fillStarts', () => {
  it.each([
    {
      filling: 'a 2-bar pattern into 4 bars twice',
      pattern: twoBarVerse,
      bars: {first: 1, last: 4},
      startBars: [1, 3],
    },
    {
      filling: 'a 2-bar pattern into 3 bars once, as the last bar is too short',
      pattern: twoBarVerse,
      bars: {first: 1, last: 3},
      startBars: [1],
    },
    {
      filling: 'a 2-bar pattern into 1 bar once, past its end',
      pattern: twoBarVerse,
      bars: {first: 1, last: 1},
      startBars: [1],
    },
    {
      filling: 'a pattern of 2 beats into 3 bars once',
      pattern: twoBeatFill,
      bars: {first: 1, last: 3},
      startBars: [1],
    },
    {
      filling: 'a pattern of 8 beats into 6 bars of 3/4 once',
      pattern: twoBarVerse,
      bars: {first: 0, last: 5},
      columnsPerBar: 12,
      startBars: [0],
    },
    {
      filling: 'a pattern of 2 beats into 2 bars of 2/4 twice',
      pattern: twoBeatFill,
      bars: {first: 0, last: 1},
      columnsPerBar: 8,
      startBars: [0, 1],
    },
  ])('puts $filling', ({pattern, bars, columnsPerBar = 16, startBars}) => {
    expect(fillStarts(pattern, bars, columnsPerBar)).toStrictEqual(
      startBars.map((bar: number): SongColumn => ({bar, position: 0})),
    );
  });
});

describe('canFillBars', () => {
  it.each<{place: string; bars: BarRange; blocks: Block[]; canFill: boolean}>([
    {
      place: 'free bars',
      bars: {first: 0, last: 1},
      blocks: [],
      canFill: true,
    },
    {
      place: 'bars half under a block of the same pattern',
      bars: {first: 0, last: 1},
      blocks: [verseInBar(1)],
      canFill: false,
    },
    {
      place: 'bars of which only the second half is free',
      bars: {first: 1, last: 4},
      blocks: [verseInBar(0)],
      canFill: true,
    },
    {
      place: 'the last bar of the song',
      bars: {first: 5, last: 5},
      blocks: [],
      canFill: false,
    },
  ])(
    'is $canFill for a 2-bar pattern and $place',
    ({bars, blocks, canFill}) => {
      expect(canFillBars(twoBarVerse, bars, sixBarSong, blocks)).toBe(canFill);
    },
  );
});
