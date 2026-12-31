import {useCallback, useEffect, useState} from 'react';
import {selectHasUnsavedChanges} from '../save-export/selectors.ts';
import type {SoundConfig} from '../save-export/sound-config.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {fileRefused, replaceAsked} from './openSoundSlice.ts';
import {
  type SoundConfigReading,
  notASoundmakerFile,
  readSoundConfig,
} from './read-sound-config.ts';
import {soundOpened} from './sound-opened.ts';

export type OpenFiles = (files: File[]) => Promise<void>;

function isJsonFile(file: File): boolean {
  return (
    file.type === 'application/json' ||
    file.name.toLowerCase().endsWith('.json')
  );
}

async function readFile(file: File): Promise<SoundConfigReading> {
  // Refused by its name and type, so a large file such as a video is never read.
  if (!isJsonFile(file)) {
    return {config: null, refusal: notASoundmakerFile};
  }

  // A dropped folder comes as a file that cannot be read: it is refused like an empty one.
  const text: string = await file.text().catch((): string => '');
  return readSoundConfig(text);
}

// A number field commits its draft when it loses the focus: left there, the draft would change the opened sound later.
function commitDraft(): void {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

export function useOpenFiles(): OpenFiles {
  const dispatch: AppDispatch = useAppDispatch();
  const hasUnsavedChanges: boolean = useAppSelector(selectHasUnsavedChanges);
  const [readConfig, setReadConfig] = useState<SoundConfig | null>(null);

  // Decided after a render, so a draft committed just before counts as an unsaved change.
  useEffect(() => {
    if (readConfig === null) {
      return;
    }

    setReadConfig(null);
    dispatch(
      hasUnsavedChanges ? replaceAsked(readConfig) : soundOpened(readConfig),
    );
  }, [readConfig, hasUnsavedChanges, dispatch]);

  return useCallback(
    async (files: File[]): Promise<void> => {
      const [file]: (File | undefined)[] = files;
      if (file === undefined) {
        return;
      }
      if (files.length > 1) {
        dispatch(fileRefused('Drop one file at a time'));
        return;
      }

      const {config, refusal}: SoundConfigReading = await readFile(file);
      if (config === null) {
        dispatch(fileRefused(refusal));
        return;
      }

      commitDraft();
      setReadConfig(config);
    },
    [dispatch],
  );
}
