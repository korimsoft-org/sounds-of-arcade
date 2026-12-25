import {useContext, useMemo} from 'react';
import {useAppDispatch, useAppSelector, useAppStore} from '../store/hooks.ts';
import type {AppDispatch, AppStore, RootState} from '../store/store.ts';
import type {Download} from './download/Download.ts';
import {DownloadContext} from './download/DownloadContext.ts';
import {
  type Export,
  exportDialogClosed,
  exportDialogOpened,
  jsonPicked,
  nameTyped,
  wavPicked,
} from './exportSlice.ts';
import {toFileName} from './file-name.ts';
import {designSaved} from './savedDesignSlice.ts';
import {
  selectCanDownload,
  selectDesign,
  selectExport,
  selectSoundConfig,
  selectWav,
} from './selectors.ts';
import {toConfigJson} from './sound-config.ts';

export type ExportActions = {
  open: () => void;
  close: () => void;
  typeName: (name: string) => void;
  pickWav: (isPicked: boolean) => void;
  pickJson: (isPicked: boolean) => void;
  download: () => void;
};

export type ExportState = Export & {
  canDownload: boolean;
  actions: ExportActions;
};

export function useExport(): ExportState {
  const exportSettings: Export = useAppSelector(selectExport);
  const canDownload: boolean = useAppSelector(selectCanDownload);
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const download: Download = useContext(DownloadContext);

  const actions: ExportActions = useMemo((): ExportActions => {
    function downloadPicked(state: RootState): void {
      const {name, isWavPicked, isJsonPicked}: Export = selectExport(state);
      if (isWavPicked) {
        download({
          fileName: toFileName(name, 'wav'),
          contents: selectWav(state),
          mimeType: 'audio/wav',
        });
      }
      if (isJsonPicked) {
        download({
          fileName: toFileName(name, 'json'),
          contents: toConfigJson(selectSoundConfig(state)),
          mimeType: 'application/json',
        });
        dispatch(designSaved(selectDesign(state)));
      }
    }

    return {
      open: (): void => {
        dispatch(exportDialogOpened());
      },
      close: (): void => {
        dispatch(exportDialogClosed());
      },
      typeName: (name: string): void => {
        dispatch(nameTyped(name));
      },
      pickWav: (isPicked: boolean): void => {
        dispatch(wavPicked(isPicked));
      },
      pickJson: (isPicked: boolean): void => {
        dispatch(jsonPicked(isPicked));
      },
      download: (): void => {
        const state: RootState = store.getState();
        if (!selectCanDownload(state)) {
          return;
        }
        downloadPicked(state);
        dispatch(exportDialogClosed());
      },
    };
  }, [dispatch, store, download]);

  return {...exportSettings, canDownload, actions};
}
