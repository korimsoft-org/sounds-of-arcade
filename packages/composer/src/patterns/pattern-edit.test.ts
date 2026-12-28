import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {withPatternHitToggled, withPatternVelocity} from './pattern-edit.ts';
import type {Pattern, PatternHit, PatternPlace} from './pattern.ts';

const place: PatternPlace = {key: 38, column: 2};

const ghostHit: PatternHit = {
  ...place,
  dynamic: Dynamic.Ghost,
  velocity: 40,
};

const kickThere: PatternHit = {
  key: 36,
  column: 2,
  dynamic: Dynamic.Normal,
  velocity: 90,
};

describe('withPatternHitToggled', () => {
  it.each([
    {change: 'places a hit', before: [kickThere], after: [kickThere, ghostHit]},
    {
      change: 'removes a hit of the same dynamic',
      before: [ghostHit, kickThere],
      after: [kickThere],
    },
    {
      change: 'changes a hit of another dynamic',
      before: [{...place, dynamic: Dynamic.Accent, velocity: 120}],
      after: [ghostHit],
    },
  ])('$change', ({before, after}) => {
    expect(
      withPatternHitToggled(aPattern({hits: before}), place, Dynamic.Ghost)
        .hits,
    ).toStrictEqual(after);
  });
});

describe('withPatternVelocity', () => {
  it.each([
    {givenVelocity: 77, storedVelocity: 77},
    {givenVelocity: 0, storedVelocity: 1},
    {givenVelocity: 200, storedVelocity: 127},
  ])(
    'stores $givenVelocity as $storedVelocity for that hit only',
    ({givenVelocity, storedVelocity}) => {
      expect(
        withPatternVelocity(
          aPattern({hits: [kickThere, ghostHit]}),
          place,
          givenVelocity,
        ).hits,
      ).toStrictEqual([kickThere, {...ghostHit, velocity: storedVelocity}]);
    },
  );

  it.each([
    {situation: 'the velocity is the same', hits: [ghostHit]},
    {situation: 'there is no hit', hits: []},
  ])('gives the same pattern when $situation', ({hits}) => {
    const pattern: Pattern = aPattern({hits});

    expect(withPatternVelocity(pattern, place, 40)).toBe(pattern);
  });
});
