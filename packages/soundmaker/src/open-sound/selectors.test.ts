import {describe, expect, it} from '@jest/globals';
import {selectSoundConfig} from '../save-export/selectors.ts';
import type {SoundConfig} from '../save-export/sound-config.ts';
import {createAppStore} from '../store/store.ts';
import {selectRefusal, selectWaitingConfig} from './selectors.ts';

describe('selectWaitingConfig', () => {
  it('reads the config that waits for the answer', () => {
    const waitingConfig: SoundConfig = selectSoundConfig(
      createAppStore().getState(),
    );

    expect(
      selectWaitingConfig(
        createAppStore({openSound: {waitingConfig, refusal: null}}).getState(),
      ),
    ).toBe(waitingConfig);
  });
});

describe('selectRefusal', () => {
  it('reads why the file was refused', () => {
    expect(
      selectRefusal(
        createAppStore({
          openSound: {waitingConfig: null, refusal: 'Row 2 has no delay'},
        }).getState(),
      ),
    ).toBe('Row 2 has no delay');
  });
});
