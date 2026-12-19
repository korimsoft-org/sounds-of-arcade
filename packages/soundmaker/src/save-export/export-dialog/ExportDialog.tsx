import {
  type ChangeEvent,
  type FormEvent,
  type RefObject,
  useEffect,
  useRef,
} from 'react';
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
  const dialogRef: RefObject<HTMLDialogElement | null> =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog: HTMLDialogElement | null = dialogRef.current;
    if (isDialogOpen && dialog?.open === false) {
      dialog.showModal();
    } else if (!isDialogOpen && dialog?.open === true) {
      dialog.close();
    }
  }, [isDialogOpen]);

  function downloadOnSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    actions.download();
  }

  return (
    <dialog
      ref={dialogRef}
      className="export-dialog"
      aria-labelledby="export-dialog-title"
      onClose={actions.close}
    >
      <form className="export-form" onSubmit={downloadOnSubmit}>
        <h2 id="export-dialog-title" className="panel-title">
          Export
        </h2>
        <label className="name-field">
          Name
          <input
            type="text"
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
          <button
            type="button"
            className="export-button"
            onClick={actions.close}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="export-button"
            disabled={!canDownload}
          >
            Download
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default ExportDialog;
