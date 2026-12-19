import Icon, {IconName} from '../icon/Icon.tsx';
import './ExportControls.css';
import ExportDialog from './ExportDialog.tsx';
import {type ExportState, useExport} from './useExport.ts';

const exportButtonLabel: string = 'Export';

function ExportControls() {
  const exportState: ExportState = useExport();

  return (
    <div className="export-controls">
      <button
        type="button"
        className="export-button"
        aria-label={exportButtonLabel}
        title={exportButtonLabel}
        onClick={exportState.actions.open}
      >
        <Icon name={IconName.Export} />
      </button>
      <ExportDialog exportState={exportState} />
    </div>
  );
}

export default ExportControls;
