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
    const scheduledColumn: ScheduledColumn = {
      column,
      startTime,
      endTime: startTime + score.secondsPerColumn(),
    };
    score.playColumn(column, startTime);
    scheduledColumns.push(scheduledColumn);
    return scheduledColumn;
  }

  function scheduleAfter(previousColumn: ScheduledColumn): void {
    const now: number = currentTime();
    let latestColumn: ScheduledColumn = previousColumn;

    while (latestColumn.endTime < now + lookaheadSeconds) {
      const nextColumn: SongColumn | null = score.columnAfter(
        latestColumn.column,
      );
      if (nextColumn === null) {
        if (now >= latestColumn.endTime) {
          stop();
          score.onEnd();
          return;
        }
        break;
      }
      // After a long hold-up of the page the song goes on from now, instead of playing all it missed at once.
      latestColumn = schedule(nextColumn, Math.max(latestColumn.endTime, now));
    }

    scheduledColumns = scheduledColumns.filter(
      (scheduledColumn: ScheduledColumn) =>
        scheduledColumn.endTime > now || scheduledColumn === latestColumn,
    );
    tickTimer = setTimeout(() => scheduleAfter(latestColumn), tickMilliseconds);
  }

  return {
    start(column: SongColumn): void {
      stop();
      scheduleAfter(schedule(column, currentTime() + startDelaySeconds));
    },
    stop,
    placeNow(): SongColumn | null {
      const now: number = currentTime();
      const soundingColumn: ScheduledColumn | undefined = scheduledColumns
        .filter(
          (scheduledColumn: ScheduledColumn) =>
            scheduledColumn.startTime <= now,
        )
        .at(-1);
      if (soundingColumn === undefined) {
        return null;
      }

      const {column, startTime, endTime}: ScheduledColumn = soundingColumn;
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
