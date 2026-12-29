import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {PatternUnit, aPatternLength} from '../patterns/pattern.ts';
import type {Place} from '../track/track.ts';
import {nameSongEdit} from './name-edit.ts';
import {
  barCountSet,
  hitToggled,
  patternLengthSet,
  patternVelocitySet,
  tempoSet,
  velocitySet,
} from './songSlice.ts';

const kick: Place = {key: 36, bar: 0, position: 0};

const snare: Place = {key: 38, bar: 0, position: 0};

describe('nameSongEdit', () => {
  it('gives two velocities of one hit the same name', () => {
    expect(nameSongEdit(velocitySet({place: kick, velocity: 91}))).toBe(
      nameSongEdit(velocitySet({place: kick, velocity: 92})),
    );
  });

  it('gives velocities of two hits different names', () => {
    expect(nameSongEdit(velocitySet({place: kick, velocity: 91}))).not.toBe(
      nameSongEdit(velocitySet({place: snare, velocity: 91})),
    );
  });

  it('gives velocities of one hit in a pattern the same name, and of two hits or patterns different ones', () => {
    function editName(
      patternId: string,
      column: number,
      velocity: number,
    ): string | null {
      return nameSongEdit(
        patternVelocitySet({patternId, place: {key: 36, column}, velocity}),
      );
    }

    expect([
      editName('fill', 0, 91) === editName('fill', 0, 92),
      editName('fill', 0, 91) === editName('fill', 1, 91),
      editName('fill', 0, 91) === editName('verse', 0, 91),
    ]).toStrictEqual([true, false, false]);
  });

  it('gives two lengths of a pattern the same name, but not in another unit', () => {
    function editName(unit: PatternUnit, unitCount: number): string | null {
      return nameSongEdit(
        patternLengthSet({
          patternId: 'verse',
          length: aPatternLength(unitCount, unit),
        }),
      );
    }

    expect([
      editName(PatternUnit.Bar, 1) === editName(PatternUnit.Bar, 16),
      editName(PatternUnit.Bar, 1) === editName(PatternUnit.Beat, 1),
    ]).toStrictEqual([true, false]);
  });

  it('gives two values of one field the same name, and two fields different names', () => {
    expect([
      nameSongEdit(barCountSet(1)) === nameSongEdit(barCountSet(16)),
      nameSongEdit(barCountSet(100)) === nameSongEdit(tempoSet(100)),
    ]).toStrictEqual([true, false]);
  });

  it('gives a placed hit no name, so each is undone by itself', () => {
    expect(
      nameSongEdit(hitToggled({place: kick, dynamic: Dynamic.Normal})),
    ).toBeNull();
  });
});
