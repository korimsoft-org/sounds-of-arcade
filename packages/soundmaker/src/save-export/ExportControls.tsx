import './ExportControls.css';
import ExportDialog from './ExportDialog.tsx';
import {type ExportState, useExport} from './useExport.ts';

function ExportControls() {
  const exportState: ExportState = useExport();

  return (
    <div className="export-controls">
      <button
        type="button"
        className="export-button"
        onClick={exportState.actions.open}
      >
        Export
      </button>
      <ExportDialog exportState={exportState} />
    </div>
  );
}

export default ExportControls;
