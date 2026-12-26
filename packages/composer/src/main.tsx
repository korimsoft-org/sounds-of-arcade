import {Provider} from 'react-redux';
import {renderApp} from 'sounds-of-arcade-ui';
import 'sounds-of-arcade-ui/theme.css';
import 'sounds-of-arcade-ui/root.css';
import 'sounds-of-arcade-ui/controls.css';
import App from './app/App.tsx';
import {
  webAudioOutput,
  loadFile,
} from './playback/audio-output/web-audio-output.ts';
import PlayerProvider from './playback/player-provider/PlayerProvider.tsx';
import {drumSoundUrls} from './drums/drum-sounds.ts';
import type {AudioOutput} from './playback/audio-output/audio-output.ts';
import {createAppStore} from './store/store.ts';

let audioContext: AudioContext | undefined;

// A retry after the sounds failed to load uses the same context: each one holds on to the audio device.
function createOutput(): Promise<AudioOutput> {
  audioContext ??= new AudioContext();
  return webAudioOutput(audioContext, drumSoundUrls, loadFile);
}

renderApp(
  <Provider store={createAppStore()}>
    <PlayerProvider createOutput={createOutput}>
      <App />
    </PlayerProvider>
  </Provider>,
);
