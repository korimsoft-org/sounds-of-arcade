import type {ChangeEvent} from 'react';
import './SaveExport.css';
import {type SaveExportState, useSaveExport} from './useSaveExport.ts';

function SaveExport() {
  const {name, isNameBlank, actions}: SaveExportState = useSaveExport();

  return (
    <div className="save-export">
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
      <button
        type="button"
        className="file-button"
        disabled={isNameBlank}
        onClick={actions.exportWav}
      >
        Export WAV
      </button>
      <button
        type="button"
        className="file-button"
        disabled={isNameBlank}
        onClick={actions.saveJson}
      >
        Save JSON
      </button>
    </div>
  );
}

export default SaveExport;
