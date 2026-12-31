import {type ChangeEvent, type FormEvent, useContext} from 'react';
import ModalDialog from '../../modal-dialog/ModalDialog.tsx';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {Download} from '../download/Download.ts';
import {DownloadContext} from '../download/DownloadContext.ts';
import {
  type Export,
  exportDialogClosed,
  jsonPicked,
  nameTyped,
  wavPicked,
} from '../exportSlice.ts';
import {toFileName} from '../file-name.ts';
import {designSaved} from '../savedDesignSlice.ts';
import {
  selectCanDownload,
  selectDesign,
  selectExport,
  selectSoundConfig,
  selectWav,
} from '../selectors.ts';
import {
  type SoundConfig,
  type SoundDesign,
  toConfigJson,
} from '../sound-config.ts';
import './ExportDialog.css';

function ExportDialog() {
  const {isDialogOpen, name, isWavPicked, isJsonPicked}: Export =
    useAppSelector(selectExport);
  const canDownload: boolean = useAppSelector(selectCanDownload);
  // Only while it is needed: it renders the whole sound.
  const wav: Uint8Array<ArrayBuffer> | null = useAppSelector(
    (state: AppState) =>
      isDialogOpen && isWavPicked ? selectWav(state) : null,
  );
  const soundConfig: SoundConfig = useAppSelector(selectSoundConfig);
  const design: SoundDesign = useAppSelector(selectDesign);
  const dispatch: AppDispatch = useAppDispatch();
  const download: Download = useContext(DownloadContext);

  function closeDialog(): void {
    dispatch(exportDialogClosed());
  }

  function typeName(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(nameTyped(event.target.value));
  }

  function pickWav(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(wavPicked(event.target.checked));
  }

  function pickJson(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(jsonPicked(event.target.checked));
  }

  function downloadOnSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!canDownload) {
      return;
    }

    if (wav !== null) {
      download({
        fileName: toFileName(name, 'wav'),
        contents: wav,
        mimeType: 'audio/wav',
      });
    }
    if (isJsonPicked) {
      download({
        fileName: toFileName(name, 'json'),
        contents: toConfigJson(soundConfig),
        mimeType: 'application/json',
      });
      dispatch(designSaved(design));
    }
    closeDialog();
  }

  return (
    <ModalDialog title="Export" isOpen={isDialogOpen} onClose={closeDialog}>
      <form className="dialog-rows export-form" onSubmit={downloadOnSubmit}>
        <label className="name-field">
          Name
          <input
            type="text"
            className="glow-field"
            value={name}
            onChange={typeName}
          />
        </label>
        <fieldset>
          <legend>File type</legend>
          <div className="choices">
            <label>
              <input type="checkbox" checked={isWavPicked} onChange={pickWav} />
              WAV
            </label>
            <label>
              <input
                type="checkbox"
                checked={isJsonPicked}
                onChange={pickJson}
              />
              JSON
            </label>
          </div>
        </fieldset>
        <div className="dialog-buttons">
          <button type="button" className="glow-button" onClick={closeDialog}>
            Cancel
          </button>
          <button type="submit" className="glow-button" disabled={!canDownload}>
            Download
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

export default ExportDialog;
