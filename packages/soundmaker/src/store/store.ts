import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {oscillatorSlice} from '../oscillator-box/oscillatorSlice.ts';

const rootReducer = combineReducers({
  oscillator: oscillatorSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

function configure(preloadedState?: RootState) {
  return configureStore({reducer: rootReducer, preloadedState});
}

export type AppStore = ReturnType<typeof configure>;
export type AppDispatch = AppStore['dispatch'];

export function createAppStore(preloadedState?: RootState): AppStore {
  return configure(preloadedState);
}
