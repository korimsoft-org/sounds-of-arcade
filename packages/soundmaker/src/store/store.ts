import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {envelopeSlice} from '../envelope-box/envelopeSlice.ts';
import {oscillatorSlice} from '../oscillator-box/oscillatorSlice.ts';
import {playbackSlice} from '../play-preview/playbackSlice.ts';
import {fileSlice} from '../save-export/fileSlice.ts';

const rootReducer = combineReducers({
  oscillator: oscillatorSlice.reducer,
  envelope: envelopeSlice.reducer,
  playback: playbackSlice.reducer,
  file: fileSlice.reducer,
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
