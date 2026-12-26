import {type ReactNode, useEffect, useState} from 'react';
import {useAppStore} from '../../store/hooks.ts';
import type {AppStore} from '../../store/store.ts';
import type {AudioOutputFactory} from '../audio-output/audio-output.ts';
import {type Player, createPlayer} from '../player.ts';
import {PlayerContext} from './PlayerContext.ts';

type PlayerProviderProps = {
  createOutput: AudioOutputFactory;
  children: ReactNode;
};

function PlayerProvider(props: PlayerProviderProps) {
  const store: AppStore = useAppStore();
  const [player] = useState<Player>(() =>
    createPlayer(store, props.createOutput),
  );

  useEffect(() => () => player.stop(), [player]);

  return <PlayerContext value={player}>{props.children}</PlayerContext>;
}

export default PlayerProvider;
