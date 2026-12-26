import {type RenderResult, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import type {AppStore} from '../store/store.ts';
import {FakeAudioOutput} from './fake-audio-output.ts';
import PlayerProvider from '../playback/player-provider/PlayerProvider.tsx';

export type RenderWithPlayerResult = RenderResult & {
  output: FakeAudioOutput;
};

export function renderWithPlayer(
  component: ReactNode,
  store: AppStore,
): RenderWithPlayerResult {
  const output: FakeAudioOutput = new FakeAudioOutput();
  const renderResult: RenderResult = render(
    <Provider store={store}>
      <PlayerProvider createOutput={async () => output}>
        {component}
      </PlayerProvider>
    </Provider>,
  );
  return {...renderResult, output};
}
