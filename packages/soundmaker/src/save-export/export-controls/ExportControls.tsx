import {IconName} from '../../icon/Icon.tsx';
import IconButton from '../../icon-button/IconButton.tsx';
import {useAppDispatch} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import ExportDialog from '../export-dialog/ExportDialog.tsx';
import {exportDialogOpened} from '../exportSlice.ts';

function ExportControls() {
  const dispatch: AppDispatch = useAppDispatch();

  function openDialog(): void {
    dispatch(exportDialogOpened());
  }

  return (
    <>
      <IconButton icon={IconName.Export} label="Export" onClick={openDialog} />
      <ExportDialog />
    </>
  );
}

export default ExportControls;
