import {inverseLinearInterpolation} from 'korimsoft-korimath';
import type {SongColumn} from '../track/track.ts';

// Asked anew for every column, so a change to the song is heard while it plays.
export type Score = {
  columnAfter: (column: SongColumn) => SongColumn | null;
  secondsPerColumn: () => number;
  playColumn: (column: SongColumn, time: number) => void;
  onEnd: () => void;
};

export type SongPlayer = {
  start: (column: SongColumn) => void;
  stop: () => void;
  // Where the song sounds now, with the position a fraction between two columns, or null while nothing plays.
  placeNow: () => SongColumn | null;
};

type ScheduledColumn = {
  column: SongColumn;
  startTime: number;
  endTime: number;
};

// Timers are late by a few milliseconds, so hits are handed to the audio clock this long before they sound.
const lookaheadSeconds: number = 0.1;
const tickMilliseconds: number = 25;

// The first hits need a moment to be handed over too, or they would start late.
const startDelaySeconds: number = 0.03;

export function createSongPlayer(
  currentTime: () => number,
  score: Score,
): SongPlayer {
  let scheduledColumns: ScheduledColumn[] = [];
  let tickTimer: ReturnType<typeof setTimeout> | undefined;

  function stop(): void {
    clearTimeout(tickTimer);
    scheduledColumns = [];
  }

  function schedule(column: SongColumn, startTime: number): ScheduledColumn {
    const scheduled: ScheduledColumn = {
      column,
      startTime,
      endTime: startTime + score.secondsPerColumn(),
    };
    score.playColumn(column, startTime);
    scheduledColumns.push(scheduled);
    return scheduled;
  }

  function scheduleAfter(previous: ScheduledColumn): void {
    const now: number = currentTime();
    let latest: ScheduledColumn = previous;

    while (latest.endTime < now + lookaheadSeconds) {
      const next: SongColumn | null = score.columnAfter(latest.column);
      if (next === null) {
        if (now >= latest.endTime) {
          stop();
          score.onEnd();
          return;
        }
        break;
      }
      // After a long hold-up of the page the song goes on from now, instead of playing all it missed at once.
      latest = schedule(next, Math.max(latest.endTime, now));
    }

    scheduledColumns = scheduledColumns.filter(
      (scheduled: ScheduledColumn) =>
        scheduled.endTime > now || scheduled === latest,
    );
    tickTimer = setTimeout(() => scheduleAfter(latest), tickMilliseconds);
  }

  return {
    start(column: SongColumn): void {
      stop();
      scheduleAfter(schedule(column, currentTime() + startDelaySeconds));
    },
    stop,
    placeNow(): SongColumn | null {
      const now: number = currentTime();
      const sounding: ScheduledColumn | undefined = scheduledColumns
        .filter((scheduled: ScheduledColumn) => scheduled.startTime <= now)
        .at(-1);
      if (sounding === undefined) {
        return null;
      }

      const {column, startTime, endTime}: ScheduledColumn = sounding;
      const playedShare: number = inverseLinearInterpolation(
        {lower: startTime, upper: endTime},
        now,
      );
      return {
        bar: column.bar,
        position: column.position + Math.min(playedShare, 1),
      };
    },
  };
}
