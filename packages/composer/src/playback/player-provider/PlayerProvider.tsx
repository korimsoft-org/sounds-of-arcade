import {type ReactNode, useEffect} from 'react';
import type {AudioOutputFactory} from '../audio-output/audio-output.ts';
import type {Player} from '../player.ts';
import {useAudioPlayer} from '../useAudioPlayer.ts';
import {PlayerContext} from './PlayerContext.ts';

type PlayerProviderProps = {
  createOutput: AudioOutputFactory;
  children: ReactNode;
};

function PlayerProvider(props: PlayerProviderProps) {
  const player: Player = useAudioPlayer(props.createOutput);

  useEffect(() => () => player.stop(), [player]);

  return <PlayerContext value={player}>{props.children}</PlayerContext>;
}

export default PlayerProvider;
