import Icon, {IconName} from '../../icon/Icon.tsx';
import './ExportControls.css';
import ExportDialog from '../export-dialog/ExportDialog.tsx';
import {type ExportActions, useExport} from '../useExport.ts';

const exportButtonLabel: string = 'Export';

function ExportControls() {
  const actions: ExportActions = useExport().actions;

  return (
    <div className="export-controls">
      <button
        type="button"
        className="glow-button export-button"
        aria-label={exportButtonLabel}
        title={exportButtonLabel}
        onClick={actions.open}
      >
        <Icon name={IconName.Export} />
      </button>
      <ExportDialog />
    </div>
  );
}

export default ExportControls;
