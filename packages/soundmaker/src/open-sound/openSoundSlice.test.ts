import {describe, expect, it} from '@jest/globals';
import {selectSoundConfig} from '../save-export/selectors.ts';
import type {SoundConfig} from '../save-export/sound-config.ts';
import {createAppStore} from '../store/store.ts';
import {
  type OpenSound,
  fileRefused,
  openSoundSlice,
  refusalClosed,
  replaceAsked,
  replaceCancelled,
} from './openSoundSlice.ts';
import {soundOpened} from './sound-opened.ts';

const reduce: typeof openSoundSlice.reducer = openSoundSlice.reducer;

const config: SoundConfig = selectSoundConfig(createAppStore().getState());

const nothingAsked: OpenSound = {waitingConfig: null, refusal: null};

describe('openSoundSlice', () => {
  it('opens with no config waiting and no refusal', () => {
    expect(reduce(undefined, {type: 'init'})).toStrictEqual(nothingAsked);
  });

  it('keeps the config while the question is asked, in place of a refusal', () => {
    expect(
      reduce({waitingConfig: null, refusal: 'No'}, replaceAsked(config)),
    ).toStrictEqual({waitingConfig: config, refusal: null});
  });

  it('keeps a refusal, in place of a waiting config', () => {
    expect(
      reduce({waitingConfig: config, refusal: null}, fileRefused('No')),
    ).toStrictEqual({waitingConfig: null, refusal: 'No'});
  });

  it.each([
    {ending: 'cancelled', action: replaceCancelled()},
    {ending: 'answered by opening the sound', action: soundOpened(config)},
  ])('lets the waiting config go when the question is $ending', ({action}) => {
    expect(
      reduce({waitingConfig: config, refusal: null}, action),
    ).toStrictEqual(nothingAsked);
  });

  it('lets the refusal go when its dialog is closed', () => {
    expect(
      reduce({waitingConfig: null, refusal: 'No'}, refusalClosed()),
    ).toStrictEqual(nothingAsked);
  });
});
