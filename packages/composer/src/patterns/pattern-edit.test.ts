import {describe, expect, it} from '@jest/globals';
import {aBuilder} from 'korimsoft-tyfun';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {withPatternHitToggled, withPatternVelocity} from './pattern-edit.ts';
import type {Pattern, PatternHit, PatternPlace} from './pattern.ts';

const place: PatternPlace = {key: 38, column: 2};

const ghostHit: PatternHit = aBuilder<PatternHit>(place)
  .withDynamic(Dynamic.Ghost)
  .withVelocity(40)
  .build();

const kickThere: PatternHit = aBuilder<PatternHit>()
  .withKey(36)
  .withColumn(2)
  .withDynamic(Dynamic.Normal)
  .withVelocity(90)
  .build();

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

  it('keeps the other hits the same objects, so that their cells do not redraw', () => {
    const [keptHit]: PatternHit[] = withPatternVelocity(
      aPattern({hits: [kickThere, ghostHit]}),
      place,
      77,
    ).hits;

    expect(keptHit).toBe(kickThere);
  });

  it.each([
    {situation: 'the velocity is the same', hits: [ghostHit]},
    {situation: 'there is no hit', hits: []},
  ])('gives the same pattern when $situation', ({hits}) => {
    const pattern: Pattern = aPattern({hits});

    expect(withPatternVelocity(pattern, place, 40)).toBe(pattern);
  });
});
