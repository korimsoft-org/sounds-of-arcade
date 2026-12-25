import ModalDialog from '../../modal-dialog/ModalDialog.tsx';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {refusalClosed} from '../openSoundSlice.ts';
import {selectRefusal} from '../selectors.ts';
import './RefusalDialog.css';

function RefusalDialog() {
  const refusal: string | null = useAppSelector(selectRefusal);
  const dispatch: AppDispatch = useAppDispatch();

  function close(): void {
    dispatch(refusalClosed());
  }

  return (
    <ModalDialog
      title="The file was not opened"
      isOpen={refusal !== null}
      onClose={close}
    >
      <p className="refusal">{refusal}</p>
      <div className="dialog-buttons">
        <button type="button" className="glow-button" onClick={close}>
          OK
        </button>
      </div>
    </ModalDialog>
  );
}

export default RefusalDialog;
