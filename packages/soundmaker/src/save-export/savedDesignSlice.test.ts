import {describe, expect, it} from '@jest/globals';
import {soundOpened} from '../open-sound/sound-opened.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {masterLevelSet} from '../mixer/masterLevelSlice.ts';
import {designSaved, savedDesignSlice} from './savedDesignSlice.ts';
import {selectDesign, selectSoundConfig} from './selectors.ts';
import type {SoundConfig, SoundDesign} from './sound-config.ts';

const reduce: typeof savedDesignSlice.reducer = savedDesignSlice.reducer;

function quietStore(): AppStore {
  const store: AppStore = createAppStore();
  store.dispatch(masterLevelSet(0.2));
  return store;
}

describe('savedDesignSlice', () => {
  it('starts with the design the app starts with', () => {
    expect(reduce(undefined, {type: 'init'})).toStrictEqual(
      selectDesign(createAppStore().getState()),
    );
  });

  it('keeps the design that is saved', () => {
    const design: SoundDesign = selectDesign(quietStore().getState());

    expect(reduce(undefined, designSaved(design))).toStrictEqual(design);
  });

  it('keeps the design of an opened file, without its name', () => {
    const config: SoundConfig = selectSoundConfig(quietStore().getState());

    expect(reduce(undefined, soundOpened(config))).toStrictEqual(
      selectDesign(quietStore().getState()),
    );
  });
});
