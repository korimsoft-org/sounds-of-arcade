import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {
  type Hit,
  type Place,
  type Track,
  emptyTrack,
  hitAt,
  withHitToggled,
  withVelocity,
  withoutHits,
} from './track.ts';

const place: Place = {key: 36, bar: 1, position: 4};

function trackWithHit(dynamic: Dynamic): Track {
  return withHitToggled(emptyTrack, place, dynamic);
}

describe('withHitToggled', () => {
  it.each([
    {dynamic: Dynamic.Accent, velocity: 120},
    {dynamic: Dynamic.Normal, velocity: 90},
    {dynamic: Dynamic.Ghost, velocity: 40},
  ])(
    'places a hit of the kind $dynamic at velocity $velocity on an empty place',
    ({dynamic, velocity}: {dynamic: Dynamic; velocity: number}) => {
      expect(trackWithHit(dynamic)).toStrictEqual({
        byId: {
          '36-1-4': {
            id: '36-1-4',
            key: 36,
            bar: 1,
            position: 4,
            dynamic,
            velocity,
          },
        },
        allIds: ['36-1-4'],
      });
    },
  );

  it('changes a hit of another kind to the given one, and keeps it one hit', () => {
    const track: Track = withHitToggled(
      trackWithHit(Dynamic.Normal),
      place,
      Dynamic.Ghost,
    );

    expect([
      hitAt(track, place)?.dynamic,
      hitAt(track, place)?.velocity,
      track.allIds.length,
    ]).toStrictEqual([Dynamic.Ghost, 40, 1]);
  });

  it('removes a hit placed as the given kind, also when it was fine-tuned since', () => {
    const fineTunedTrack: Track = withVelocity(
      trackWithHit(Dynamic.Normal),
      place,
      45,
    );

    expect(withHitToggled(fineTunedTrack, place, Dynamic.Normal)).toStrictEqual(
      {
        byId: {},
        allIds: [],
      },
    );
  });

  it.each<{neighbour: string; otherPlace: Place}>([
    {neighbour: 'drum', otherPlace: {key: 38, bar: 1, position: 4}},
    {neighbour: 'bar', otherPlace: {key: 36, bar: 2, position: 4}},
    {neighbour: 'position', otherPlace: {key: 36, bar: 1, position: 5}},
  ])(
    'leaves a hit on another $neighbour alone',
    ({otherPlace}: {otherPlace: Place}) => {
      const track: Track = withHitToggled(
        trackWithHit(Dynamic.Normal),
        otherPlace,
        Dynamic.Normal,
      );

      expect(track.allIds.length).toBe(2);
    },
  );
});

describe('withVelocity', () => {
  it.each([
    {velocity: 100, storedVelocity: 100},
    {velocity: 0, storedVelocity: 1},
    {velocity: 200, storedVelocity: 127},
  ])(
    'stores the velocity $velocity as $storedVelocity',
    ({
      velocity,
      storedVelocity,
    }: {
      velocity: number;
      storedVelocity: number;
    }) => {
      const track: Track = withVelocity(
        trackWithHit(Dynamic.Normal),
        place,
        velocity,
      );

      expect(hitAt(track, place)?.velocity).toBe(storedVelocity);
    },
  );

  it('places no hit on an empty place', () => {
    expect(withVelocity(emptyTrack, place, 100)).toBe(emptyTrack);
  });
});

describe('withoutHits', () => {
  it('removes the hits asked for and keeps the others', () => {
    const track: Track = withHitToggled(
      trackWithHit(Dynamic.Normal),
      {key: 38, bar: 0, position: 0},
      Dynamic.Normal,
    );

    expect(
      withoutHits(track, (hit: Hit) => hit.key === place.key).allIds,
    ).toStrictEqual(['38-0-0']);
  });
});
