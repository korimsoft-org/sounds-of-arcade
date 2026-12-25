import {useCallback} from 'react';
import {selectHasUnsavedChanges} from '../save-export/selectors.ts';
import {useAppStore} from '../store/hooks.ts';
import type {AppStore} from '../store/store.ts';
import {fileRefused, replaceAsked} from './openSoundSlice.ts';
import {
  type SoundConfigReading,
  notASoundmakerFile,
  readSoundConfig,
} from './read-sound-config.ts';
import {soundOpened} from './sound-opened.ts';

export type OpenFiles = (files: File[]) => Promise<void>;

async function readFile(file: File): Promise<SoundConfigReading> {
  let text: string;
  try {
    text = await file.text();
  } catch {
    // A dropped folder comes as a file that cannot be read.
    return {config: null, refusal: notASoundmakerFile};
  }
  return readSoundConfig(text);
}

// A number field commits its draft when it loses the focus: left there, the draft would change the opened sound later.
function commitDraft(): void {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

export function useOpenFiles(): OpenFiles {
  const store: AppStore = useAppStore();

  return useCallback(
    async (files: File[]): Promise<void> => {
      const [file]: (File | undefined)[] = files;
      if (file === undefined) {
        return;
      }
      if (files.length > 1) {
        store.dispatch(fileRefused('Drop one file at a time'));
        return;
      }

      const {config, refusal}: SoundConfigReading = await readFile(file);
      if (config === null) {
        store.dispatch(fileRefused(refusal));
        return;
      }

      commitDraft();
      store.dispatch(
        selectHasUnsavedChanges(store.getState())
          ? replaceAsked(config)
          : soundOpened(config),
      );
    },
    [store],
  );
}
