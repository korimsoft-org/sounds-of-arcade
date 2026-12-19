import {describe, expect, it} from '@jest/globals';
import {inverseLinearInterpolation} from 'korimsoft-korimath';
import type {Signal} from '../signals/signal.ts';
import {type Adsr, Curve, adsrEnvelope, adsrSeconds} from './adsr-envelope.ts';

const linear: Adsr = {
  attack: {seconds: 0.1, curve: Curve.Linear},
  decay: {seconds: 0.2, curve: Curve.Linear},
  sustain: 0.4,
  release: {seconds: 0.5, curve: Curve.Linear},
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
        attack: {seconds: 0.1, curve: Curve.Linear},
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('starts at 1 with an attack of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0, curve: Curve.Linear},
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
        attack: {seconds: 0.1, curve: Curve.Linear},
        decay: {seconds: 0.2, curve: Curve.Linear},
        sustain: 0.4,
        gate: 1,
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('goes straight to the sustain of 0.4 after the attack with a decay of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0.1, curve: Curve.Linear},
      decay: {seconds: 0, curve: Curve.Linear},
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
        release: {seconds: 0.5, curve: Curve.Linear},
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
        attack: {seconds: 0.1, curve: Curve.Linear},
        release: {seconds: 0.1, curve: Curve.Linear},
        gate: 0.05,
      });

      expect(envelope(seconds)).toBeCloseTo(level, 12);
    },
  );

  it('releases from 0.7 when a gate of 0.2 s closes halfway through a decay of 0.2 s to a sustain of 0.4, after an attack of 0.1 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      attack: {seconds: 0.1, curve: Curve.Linear},
      decay: {seconds: 0.2, curve: Curve.Linear},
      sustain: 0.4,
      release: {seconds: 0.5, curve: Curve.Linear},
      gate: 0.2,
    });

    expect(envelope(0.45)).toBeCloseTo(0.35, 12);
  });

  it('drops to 0 when the gate of 1 s closes with a release of 0 s', () => {
    const envelope: Signal = adsrEnvelope({
      ...linear,
      release: {seconds: 0, curve: Curve.Linear},
      gate: 1,
    });

    expect(envelope(1)).toBe(0);
  });

  it.each([
    {stage: 'attack', halfway: 0.5, end: 1, from: 0, to: 1},
    {stage: 'decay', halfway: 1.5, end: 2, from: 1, to: 0.4},
    {stage: 'release', halfway: 3.5, end: 4, from: 0.4, to: 0},
  ])(
    'an exponential $stage of 1 s goes more than halfway from $from to $to in its first half and reaches $to at its end',
    ({
      halfway,
      end,
      from,
      to,
    }: {
      halfway: number;
      end: number;
      from: number;
      to: number;
    }) => {
      const envelope: Signal = adsrEnvelope({
        attack: {seconds: 1, curve: Curve.Exponential},
        decay: {seconds: 1, curve: Curve.Exponential},
        sustain: 0.4,
        release: {seconds: 1, curve: Curve.Exponential},
        gate: 3,
      });

      expect(
        inverseLinearInterpolation({lower: from, upper: to}, envelope(halfway)),
      ).toBeGreaterThan(0.5);
      expect(envelope(end)).toBeCloseTo(to, 12);
    },
  );
});

describe('adsrSeconds', () => {
  it('lasts the gate of 1 s plus the release of 0.5 s', () => {
    expect(
      adsrSeconds({
        ...linear,
        release: {seconds: 0.5, curve: Curve.Linear},
        gate: 1,
      }),
    ).toBe(1.5);
  });
});
