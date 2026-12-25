import {IconName} from '../../icon/Icon.tsx';
import IconButton from '../../icon-button/IconButton.tsx';
import ExportDialog from '../export-dialog/ExportDialog.tsx';
import {type ExportActions, useExport} from '../useExport.ts';

function ExportControls() {
  const actions: ExportActions = useExport().actions;

  return (
    <>
      <IconButton
        icon={IconName.Export}
        label="Export"
        onClick={actions.open}
      />
      <ExportDialog />
    </>
  );
}

export default ExportControls;
