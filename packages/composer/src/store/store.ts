import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {dynamicSlice} from '../dynamics/dynamicSlice.ts';
import {nameSongEdit} from '../song/name-edit.ts';
import {editorSlice} from '../patterns/editorSlice.ts';
import {placementSlice} from '../patterns/placementSlice.ts';
import {playbackSlice} from '../playback/playbackSlice.ts';
import {songSlice} from '../song/songSlice.ts';
import {splitChoiceSlice} from '../splits/splitChoiceSlice.ts';
import {undoable} from '../undo/undoable.ts';
import {zoomSlice} from '../zoom/zoomSlice.ts';

const rootReducer = combineReducers({
  song: undoable(songSlice.reducer, nameSongEdit),
  dynamic: dynamicSlice.reducer,
  splitChoice: splitChoiceSlice.reducer,
  zoom: zoomSlice.reducer,
  placement: placementSlice.reducer,
  editor: editorSlice.reducer,
  playback: playbackSlice.reducer,
});

export type AppState = ReturnType<typeof rootReducer>;

function configure(preloadedState?: Partial<AppState>) {
  return configureStore({reducer: rootReducer, preloadedState});
}

export type AppStore = ReturnType<typeof configure>;
export type AppDispatch = AppStore['dispatch'];

export function createAppStore(preloadedState?: Partial<AppState>): AppStore {
  return configure(preloadedState);
}
