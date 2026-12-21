import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {EnvelopeSettings} from './settings.ts';
import {envelopeSummary} from './summary.ts';

export const selectEnvelopeSettings: SelectorFn<RootState, EnvelopeSettings> = (
  state: RootState,
): EnvelopeSettings => state.envelope;

export const selectEnvelopeSummary: SelectorFn<RootState, string[]> =
  createSelector([selectEnvelopeSettings], envelopeSummary);
