import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {
  type Dynamic,
  dynamicVelocities,
  velocityLimits,
} from '../dynamics/dynamic.ts';

// One line of a track's grid: a drum, or later a note of the bass.
export type TrackLine = {
  key: number;
  name: string;
};

// The bar counts from 0, and so does the position, in sixteenth notes from the start of the bar.
export type Place = {
  key: number;
  bar: number;
  position: number;
};

export type Hit = Place & {
  id: string;
  dynamic: Dynamic;
  velocity: number;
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

function withoutHit(track: Track, removedId: string): Track {
  const {[removedId]: _removedHit, ...byId} = track.byId;
  return {
    byId,
    allIds: track.allIds.filter((id: string) => id !== removedId),
  };
}

export function withHitToggled(
  track: Track,
  place: Place,
  dynamic: Dynamic,
): Track {
  if (hitAt(track, place)?.dynamic === dynamic) {
    return withoutHit(track, hitIdAt(place));
  }

  return withHit(track, {
    id: hitIdAt(place),
    key: place.key,
    bar: place.bar,
    position: place.position,
    dynamic,
    velocity: dynamicVelocities[dynamic],
  });
}

export function withVelocity(
  track: Track,
  place: Place,
  velocity: number,
): Track {
  const hit: Hit | undefined = hitAt(track, place);
  const limitedVelocity: number = clamp(
    Math.round(velocity),
    velocityLimits.lower,
    velocityLimits.upper,
  );

  if (hit === undefined || hit.velocity === limitedVelocity) {
    return track;
  }

  return withHit(track, {...hit, velocity: limitedVelocity});
}
