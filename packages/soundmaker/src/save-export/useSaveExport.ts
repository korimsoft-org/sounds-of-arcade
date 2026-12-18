import {useContext, useMemo} from 'react';
import {useAppDispatch, useAppSelector, useAppStore} from '../store/hooks.ts';
import type {AppDispatch, AppStore} from '../store/store.ts';
import type {Download} from './download/Download.ts';
import {DownloadContext} from './download/DownloadContext.ts';
import {isBlankName, toFileName} from './file-name.ts';
import {nameTyped} from './fileSlice.ts';
import {selectName, selectSoundConfig, selectWav} from './selectors.ts';
import {toConfigJson} from './sound-config.ts';

export type SaveExportActions = {
  typeName: (name: string) => void;
  exportWav: () => void;
  saveJson: () => void;
};

export type SaveExportState = {
  name: string;
  isNameBlank: boolean;
  actions: SaveExportActions;
};

export function useSaveExport(): SaveExportState {
  const name: string = useAppSelector(selectName);
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const download: Download = useContext(DownloadContext);

  const actions: SaveExportActions = useMemo(
    (): SaveExportActions => ({
      typeName: (typedName: string): void => {
        dispatch(nameTyped(typedName));
      },
      exportWav: (): void => {
        download({
          fileName: toFileName(selectName(store.getState()), 'wav'),
          contents: selectWav(store.getState()),
          mimeType: 'audio/wav',
        });
      },
      saveJson: (): void => {
        download({
          fileName: toFileName(selectName(store.getState()), 'json'),
          contents: toConfigJson(selectSoundConfig(store.getState())),
          mimeType: 'application/json',
        });
      },
    }),
    [dispatch, store, download],
  );

  return {name, isNameBlank: isBlankName(name), actions};
}
