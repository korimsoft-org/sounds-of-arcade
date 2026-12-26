import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import type {SongColumn} from '../track/track.ts';
import {columnAfter} from './song-column.ts';
import {type SongPlayer, createSongPlayer} from './song-player.ts';

type PlayedColumn = SongColumn & {time: number};

const columnsPerBar: number = 4;

const startDelay: number = 0.03;

let seconds: number;
let secondsPerColumn: number;
let isRepeating: boolean;
let playedColumns: PlayedColumn[];
let endTimes: number[];
let player: SongPlayer;

function letPass(passedSeconds: number): void {
  const stepSeconds: number = 0.005;
  const stepCount: number = Math.round(passedSeconds / stepSeconds);
  for (let step = 0; step < stepCount; step++) {
    seconds += stepSeconds;
    jest.advanceTimersByTime(stepSeconds * 1000);
  }
}

function playedPositions(): number[] {
  return playedColumns.map((column: PlayedColumn) => column.position);
}

describe('createSongPlayer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    seconds = 10;
    secondsPerColumn = 0.2;
    isRepeating = false;
    playedColumns = [];
    endTimes = [];
    player = createSongPlayer(() => seconds, {
      columnAfter: (column: SongColumn) =>
        columnAfter(column, {
          columnsPerBar,
          barCount: 1,
          repeatedBars: isRepeating ? {first: 0, last: 0} : null,
        }),
      secondsPerColumn: () => secondsPerColumn,
      playColumn: (column: SongColumn, time: number) => {
        playedColumns.push({...column, time});
      },
      onEnd: () => {
        endTimes.push(seconds);
      },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('plays the columns 0.2 s apart on the audio clock, and ends when the last one is over', () => {
    player.start({bar: 0, position: 0});
    letPass(2);

    const times: number[] = playedColumns.map(
      (column: PlayedColumn) => column.time - 10 - startDelay,
    );
    expect(playedPositions()).toStrictEqual([0, 1, 2, 3]);
    [0, 0.2, 0.4, 0.6].forEach((time: number, index: number) => {
      expect(times[index]).toBeCloseTo(time, 6);
    });
    expect(endTimes.length).toBe(1);
    expect((endTimes[0] ?? 0) - 10 - startDelay).toBeCloseTo(0.8, 1);
  });

  it('starts at the given column and goes round while the song repeats', () => {
    isRepeating = true;
    player.start({bar: 0, position: 2});
    letPass(0.95);

    expect([playedPositions(), endTimes]).toStrictEqual([
      [2, 3, 0, 1, 2, 3],
      [],
    ]);
  });

  it('goes round when repeating is turned on during the last column', () => {
    player.start({bar: 0, position: 3});
    letPass(0.2);
    isRepeating = true;
    letPass(0.1);

    expect([playedPositions(), endTimes]).toStrictEqual([[3, 0], []]);
  });

  it('follows a change of tempo', () => {
    player.start({bar: 0, position: 0});
    secondsPerColumn = 0.3;
    letPass(0.6);

    const [, secondColumn, thirdColumn]: PlayedColumn[] = playedColumns;
    expect((thirdColumn?.time ?? 0) - (secondColumn?.time ?? 0)).toBeCloseTo(
      0.3,
      6,
    );
  });

  it('plays nothing more once it is stopped', () => {
    player.start({bar: 0, position: 0});
    player.stop();
    letPass(1);

    expect([playedPositions(), endTimes, player.placeNow()]).toStrictEqual([
      [0],
      [],
      null,
    ]);
  });

  it('goes on from now after a hold-up of 5 s, without playing the missed columns at once', () => {
    isRepeating = true;
    player.start({bar: 0, position: 0});
    seconds += 5;
    jest.advanceTimersByTime(25);

    expect(playedColumns.slice(1)).toStrictEqual([
      {bar: 0, position: 1, time: 15},
    ]);
  });

  it('tells the place that sounds now, also between two columns, and none before the start', () => {
    player.start({bar: 0, position: 0});
    const placeBeforeStart: SongColumn | null = player.placeNow();
    letPass(startDelay + 0.3);

    const place: SongColumn | null = player.placeNow();
    expect([placeBeforeStart, place?.bar]).toStrictEqual([null, 0]);
    expect(place?.position).toBeCloseTo(1.5, 6);
  });
});
