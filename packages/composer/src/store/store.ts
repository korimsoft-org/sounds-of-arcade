import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {songSlice} from '../song/songSlice.ts';

const rootReducer = combineReducers({
  song: songSlice.reducer,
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
