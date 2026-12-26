import {Dynamic, dynamicVelocities} from '../../dynamics/dynamic.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import type {TrackLine} from '../track.ts';
import './LineName.css';

type LineNameProps = {
  line: TrackLine;
};

function LineName(props: LineNameProps) {
  const {key, name}: TrackLine = props.line;
  const player: Player = usePlayer();

  function playAlone(): void {
    player.playDrum(key, dynamicVelocities[Dynamic.Normal]);
  }

  return (
    <button
      type="button"
      className="line-name"
      title={`Play the ${name.toLowerCase()}`}
      onClick={playAlone}
    >
      {name}
    </button>
  );
}

export default LineName;
