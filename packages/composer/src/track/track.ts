import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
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

export type Place = SongColumn & {
  key: number;
};

// All that playing and drawing a hit needs, wherever it is stored.
export type HitSound = {
  key: number;
  dynamic: Dynamic;
  velocity: number;
};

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

export function withoutHits(
  track: Track,
  isRemoved: (hit: Hit) => boolean,
): Track {
  const keptHits: Hit[] = track.allIds
    .map((id: string) => track.byId[id])
    .filter((hit: Hit) => !isRemoved(hit));

  return {
    byId: Object.fromEntries(keptHits.map((hit: Hit) => [hit.id, hit])),
    allIds: keptHits.map((hit: Hit) => hit.id),
  };
}

export function withHitToggled(
  track: Track,
  place: Place,
  dynamic: Dynamic,
): Track {
  if (hitAt(track, place)?.dynamic === dynamic) {
    return withoutHits(track, (hit: Hit) => hit.id === hitIdAt(place));
  }

  return withHit(track, {
    ...place,
    id: hitIdAt(place),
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
  const limitedVelocity: number = clamp(velocity, velocityLimits);

  if (hit === undefined || hit.velocity === limitedVelocity) {
    return track;
  }

  return withHit(track, {...hit, velocity: limitedVelocity});
}
