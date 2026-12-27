import {type RenderResult, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import type {AppStore} from '../store/store.ts';

export function renderWithStore(
  component: ReactNode,
  store: AppStore,
): RenderResult {
  return render(<Provider store={store}>{component}</Provider>);
}
