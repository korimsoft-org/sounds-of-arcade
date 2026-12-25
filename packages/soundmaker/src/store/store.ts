import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {openBoxSlice} from '../compact-box/openBoxSlice.ts';
import {compressorSlice} from '../compressor-box/compressorSlice.ts';
import {masterLevelSlice} from '../mixer/masterLevelSlice.ts';
import {playbackSlice} from '../preview-player/playbackSlice.ts';
import {openSoundSlice} from '../open-sound/openSoundSlice.ts';
import {rowsSlice} from '../row/rowsSlice.ts';
import {exportSlice} from '../save-export/exportSlice.ts';
import {savedDesignSlice} from '../save-export/savedDesignSlice.ts';
import {sampleRateSlice} from '../sound/sampleRateSlice.ts';
import {toolboxSlice} from '../toolbox/toolboxSlice.ts';

const rootReducer = combineReducers({
  rows: rowsSlice.reducer,
  masterLevel: masterLevelSlice.reducer,
  compressor: compressorSlice.reducer,
  sampleRate: sampleRateSlice.reducer,
  playback: playbackSlice.reducer,
  export: exportSlice.reducer,
  openBox: openBoxSlice.reducer,
  toolbox: toolboxSlice.reducer,
  openSound: openSoundSlice.reducer,
  savedDesign: savedDesignSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

function configure(preloadedState?: Partial<RootState>) {
  return configureStore({reducer: rootReducer, preloadedState});
}

export type AppStore = ReturnType<typeof configure>;
export type AppDispatch = AppStore['dispatch'];

export function createAppStore(preloadedState?: Partial<RootState>): AppStore {
  return configure(preloadedState);
}
