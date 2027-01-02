import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {withoutItems} from '../store/slice-state.ts';
import {
  type Dynamic,
  dynamicVelocities,
  velocityLimits,
} from '../dynamics/dynamic.ts';

export type TrackLine = {
  key: number;
  name: string;
};

// The bar counts from 0, and so does the position, in sixteenth notes from the start of the bar.
export type SongColumn = {
  bar: number;
  position: number;
};

export function columnNumber(
  {bar, position}: SongColumn,
  columnsPerBar: number,
): number {
  return bar * columnsPerBar + position;
}

export function songColumnAt(
  column: number,
  columnsPerBar: number,
): SongColumn {
  return {
    bar: Math.floor(column / columnsPerBar),
    position: column % columnsPerBar,
  };
}

export type Place = SongColumn & {
  key: number;
};

export type HitSound = {
  key: number;
  dynamic: Dynamic;
  velocity: number;
};

// How far into its column the hit starts, from 0 up to but not including 1. Left out, it starts with the column.
export type ColumnHit = HitSound & {
  startInColumn?: number;
};

export type HitsInColumn = (column: SongColumn) => ColumnHit[];

export type Hit = Place &
  HitSound & {
    id: string;
  };

export type Track = SliceState<Hit>;

export const emptyTrack: Track = {byId: {}, allIds: []};

// A place holds one hit at most, so the place names the hit.
export function hitIdAt(place: Place): string {
  return `${place.key}-${place.bar}-${place.position}`;
}

export function hitAt(track: Track, place: Place): Hit | undefined {
  return track.byId[hitIdAt(place)];
}

function withHit(track: Track, hit: Hit): Track {
  return {
    byId: {...track.byId, [hit.id]: hit},
    allIds:
      track.byId[hit.id] === undefined
        ? [...track.allIds, hit.id]
        : track.allIds,
  };
}

export function soundAfterToggle(
  currentHit: HitSound | undefined,
  key: number,
  dynamic: Dynamic,
): HitSound | undefined {
  return currentHit?.dynamic === dynamic
    ? undefined
    : {key, dynamic, velocity: dynamicVelocities[dynamic]};
}

export function withHitToggled(
  track: Track,
  place: Place,
  dynamic: Dynamic,
): Track {
  const sound: HitSound | undefined = soundAfterToggle(
    hitAt(track, place),
    place.key,
    dynamic,
  );
  return sound === undefined
    ? withoutItems(track, (hit: Hit) => hit.id === hitIdAt(place))
    : withHit(track, {...place, ...sound, id: hitIdAt(place)});
}

export function withVelocity(
  track: Track,
  place: Place,
  velocity: number,
): Track {
  const hit: Hit | undefined = hitAt(track, place);
  const limitedVelocity: number = clamp(velocity, velocityLimits);

  if (hit === undefined || hit.velocity === limitedVelocity) {
    return track;
  }

  return withHit(track, {...hit, velocity: limitedVelocity});
}
