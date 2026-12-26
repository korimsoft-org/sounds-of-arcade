import {selectSoundConfig} from '../save-export/selectors.ts';
import {type SoundConfig, toConfigJson} from '../save-export/sound-config.ts';
import {createAppStore} from '../store/store.ts';

// For tests: an exported file of the opening design with the given changes.
export function aSoundFile(changes: Partial<SoundConfig>): File {
  const config: SoundConfig = {
    ...selectSoundConfig(createAppStore().getState()),
    ...changes,
  };
  return new File([toConfigJson(config)], 'sound.json');
}
