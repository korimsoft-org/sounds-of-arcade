import {Provider} from 'react-redux';
import {renderApp} from 'sounds-of-arcade-ui';
import 'sounds-of-arcade-ui/theme.css';
import 'sounds-of-arcade-ui/root.css';
import 'sounds-of-arcade-ui/controls.css';
import App from './app/App.tsx';
import {audioOutputFactory} from './playback/audio-output/audio-output-factory.ts';
import {loadFile} from './playback/audio-output/web-audio-output.ts';
import PlayerProvider from './playback/player-provider/PlayerProvider.tsx';
import {drumSoundUrls} from './drums/drum-sounds.ts';
import type {AudioOutputFactory} from './playback/audio-output/audio-output.ts';
import {createAppStore} from './store/store.ts';

const createOutput: AudioOutputFactory = audioOutputFactory(
  () => new AudioContext(),
  drumSoundUrls,
  loadFile,
);

renderApp(
  <Provider store={createAppStore()}>
    <PlayerProvider createOutput={createOutput}>
      <App />
    </PlayerProvider>
  </Provider>,
);
