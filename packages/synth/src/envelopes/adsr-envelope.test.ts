import {describe, expect, it} from '@jest/globals';
import {inverseLinearInterpolation} from 'korimsoft-korimath';
import type {Signal} from '../signals/signal.ts';
import {type Adsr, adsrEnvelope, adsrSeconds} from './adsr-envelope.ts';

const linear: Adsr = {
  attack: {seconds: 0.1, bend: 0},
  decay: {seconds: 0.2, bend: 0},
  sustain: 0.4,
  release: {seconds: 0.5, bend: 0},
  gate: 1,
};

describe('adsrEnvelope', () => {
  it.each([
    {seconds: 0, level: 0},
    {seconds: 0.05, level: 0.5},
    {seconds: 0.1, level: 1},
  ])(
    'rises from 0 to 1 over an attack of 0.1 s: $level at $seconds s',
    ({seconds, level}: {seconds: number; level: number}) => {
      const envelope: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 0.1, bend: 0},
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('starts at 1 with an attack of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0, bend: 0},
    });

    expect(envelope(0)).toBe(1);
  });

  it.each([
    {seconds: 0.2, level: 0.7},
    {seconds: 0.3, level: 0.4},
    {seconds: 0.9, level: 0.4},
  ])(
    'falls from 1 to the sustain of 0.4 over a decay of 0.2 s after an attack of 0.1 s, and holds it until the gate of 1 s closes: $level at $seconds s',
    ({seconds, level}: {seconds: number; level: number}) => {
      const envelope: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 0.1, bend: 0},
        decay: {seconds: 0.2, bend: 0},
        sustain: 0.4,
        gate: 1,
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('goes straight to the sustain of 0.4 after the attack with a decay of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0.1, bend: 0},
      decay: {seconds: 0, bend: 0},
      sustain: 0.4,
    });

    expect(envelope(0.1)).toBe(0.4);
  });

  it.each([
    {seconds: 1, level: 0.4},
    {seconds: 1.25, level: 0.2},
    {seconds: 1.5, level: 0},
    {seconds: 2, level: 0},
  ])(
    'falls from the sustain of 0.4 to 0 over a release of 0.5 s once the gate of 1 s closes, and stays at 0: $level at $seconds s',
    ({seconds, level}: {seconds: number; level: number}) => {
      const envelope: Signal = adsrEnvelope({
        ...linear,
        sustain: 0.4,
        release: {seconds: 0.5, bend: 0},
        gate: 1,
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it.each([
    {seconds: 0.05, level: 0.5},
    {seconds: 0.1, level: 0.25},
    {seconds: 0.15, level: 0},
  ])(
    'releases from 0.5 when a gate of 0.05 s closes halfway through an attack of 0.1 s, over a release of 0.1 s: $level at $seconds s',
    ({seconds, level}: {seconds: number; level: number}) => {
      const envelope: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 0.1, bend: 0},
        release: {seconds: 0.1, bend: 0},
        gate: 0.05,
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('releases from 0.7 when a gate of 0.2 s closes halfway through a decay of 0.2 s to a sustain of 0.4, after an attack of 0.1 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0.1, bend: 0},
      decay: {seconds: 0.2, bend: 0},
      sustain: 0.4,
      release: {seconds: 0.5, bend: 0},
      gate: 0.2,
    });

    expect(envelope(0.45)).toBeCloseTo(0.35, 12);
  });

  it('drops to 0 when the gate of 1 s closes with a release of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      release: {seconds: 0, bend: 0},
      gate: 1,
    });

    expect(envelope(1)).toBe(0);
  });

  it.each([
    {bend: 1, level: 0.924},
    {bend: 0.5, level: 0.777},
    {bend: 0, level: 0.5},
    {bend: -0.5, level: 0.223},
    {bend: -1, level: 0.076},
  ])(
    'an attack of 1 s with a bend of $bend is at $level halfway through',
    ({bend, level}: {bend: number; level: number}) => {
      const envelope: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 1, bend},
      });

      expect(envelope(0.5)).toBeCloseTo(level, 3);
    },
  );

  it.each([
    {bend: 3, limit: 1},
    {bend: -3, limit: -1},
  ])(
    'bends an attack with a bend of $bend as much as with a bend of $limit',
    ({bend, limit}: {bend: number; limit: number}) => {
      const beyondLimit: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 1, bend},
      });
      const atLimit: Signal = adsrEnvelope({
        ...linear,
        attack: {seconds: 1, bend: limit},
      });

      expect(beyondLimit(0.5)).toBe(atLimit(0.5));
    },
  );

  it.each([
    {
      stage: 'attack',
      bend: 1,
      share: 0.924,
      halfway: 0.5,
      end: 1,
      from: 0,
      to: 1,
    },
    {
      stage: 'decay',
      bend: 1,
      share: 0.924,
      halfway: 1.5,
      end: 2,
      from: 1,
      to: 0.4,
    },
    {
      stage: 'release',
      bend: 1,
      share: 0.924,
      halfway: 3.5,
      end: 4,
      from: 0.4,
      to: 0,
    },
    {
      stage: 'attack',
      bend: -1,
      share: 0.076,
      halfway: 0.5,
      end: 1,
      from: 0,
      to: 1,
    },
    {
      stage: 'decay',
      bend: -1,
      share: 0.076,
      halfway: 1.5,
      end: 2,
      from: 1,
      to: 0.4,
    },
    {
      stage: 'release',
      bend: -1,
      share: 0.076,
      halfway: 3.5,
      end: 4,
      from: 0.4,
      to: 0,
    },
  ])(
    'a $stage of 1 s with a bend of $bend covers $share of its way from $from to $to in its first half and reaches $to at its end',
    ({
      bend,
      share,
      halfway,
      end,
      from,
      to,
    }: {
      bend: number;
      share: number;
      halfway: number;
      end: number;
      from: number;
      to: number;
    }) => {
      const envelope: Signal = adsrEnvelope({
        attack: {seconds: 1, bend},
        decay: {seconds: 1, bend},
        sustain: 0.4,
        release: {seconds: 1, bend},
        gate: 3,
      });

      expect(
        inverseLinearInterpolation({lower: from, upper: to}, envelope(halfway)),
      ).toBeCloseTo(share, 3);
      expect(envelope(end)).toBeCloseTo(to, 12);
    },
  );
});

describe('adsrSeconds', () => {
  it('lasts the gate of 1 s plus the release of 0.5 s', () => {
    expect(
      adsrSeconds({
        ...linear,
        release: {seconds: 0.5, bend: 0},
        gate: 1,
      }),
    ).toBe(1.5);
  });
});
