import {createContext} from 'react';
import type {AudioOutput} from '../preview-player.ts';
import {webAudioOutput} from './web-audio-output.ts';

export type AudioOutputFactory = () => AudioOutput;

// A factory, so the AudioContext is made at the first Play: browsers keep an AudioContext made before a click silent.
export const AudioOutputContext = createContext<AudioOutputFactory>(
  (): AudioOutput => webAudioOutput(new AudioContext()),
);
