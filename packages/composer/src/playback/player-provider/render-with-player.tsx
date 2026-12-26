import {type RenderResult, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import type {AppStore} from '../../store/store.ts';
import {FakeAudioOutput} from '../audio-output/fake-audio-output.ts';
import PlayerProvider from './PlayerProvider.tsx';

export type RenderWithPlayerResult = RenderResult & {
  output: FakeAudioOutput;
};

// For tests of the components that play.
export function renderWithPlayer(
  component: ReactNode,
  store: AppStore,
): RenderWithPlayerResult {
  const output: FakeAudioOutput = new FakeAudioOutput();
  const rendered: RenderResult = render(
    <Provider store={store}>
      <PlayerProvider createOutput={async () => output}>
        {component}
      </PlayerProvider>
    </Provider>,
  );
  return {...rendered, output};
}
