import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import type {Place} from '../track/track.ts';
import {nameSongEdit} from './name-edit.ts';
import {barCountSet, hitToggled, tempoSet, velocitySet} from './songSlice.ts';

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
