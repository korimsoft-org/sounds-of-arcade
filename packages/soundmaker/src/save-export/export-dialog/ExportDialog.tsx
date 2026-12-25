import type {ChangeEvent, FormEvent} from 'react';
import ModalDialog from '../../modal-dialog/ModalDialog.tsx';
import {type ExportState, useExport} from '../useExport.ts';
import './ExportDialog.css';

function ExportDialog() {
  const {
    isDialogOpen,
    name,
    isWavPicked,
    isJsonPicked,
    canDownload,
    actions,
  }: ExportState = useExport();

  function downloadOnSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    actions.download();
  }

  return (
    <ModalDialog title="Export" isOpen={isDialogOpen} onClose={actions.close}>
      <form className="dialog-rows export-form" onSubmit={downloadOnSubmit}>
        <label className="name-field">
          Name
          <input
            type="text"
            className="glow-field"
            value={name}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              actions.typeName(event.target.value)
            }
          />
        </label>
        <fieldset>
          <legend>File type</legend>
          <div className="choices">
            <label>
              <input
                type="checkbox"
                checked={isWavPicked}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  actions.pickWav(event.target.checked)
                }
              />
              WAV
            </label>
            <label>
              <input
                type="checkbox"
                checked={isJsonPicked}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  actions.pickJson(event.target.checked)
                }
              />
              JSON
            </label>
          </div>
        </fieldset>
        <div className="dialog-buttons">
          <button type="button" className="glow-button" onClick={actions.close}>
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
