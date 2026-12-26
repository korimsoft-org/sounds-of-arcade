import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {dynamicSlice} from '../dynamics/dynamicSlice.ts';
import {nameSongEdit} from '../song/name-edit.ts';
import {songSlice} from '../song/songSlice.ts';
import {undoable} from '../undo/undoable.ts';

const rootReducer = combineReducers({
  song: undoable(songSlice.reducer, nameSongEdit),
  dynamic: dynamicSlice.reducer,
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
