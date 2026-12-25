import ModalDialog from '../../modal-dialog/ModalDialog.tsx';
import type {SoundConfig} from '../../save-export/sound-config.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {replaceCancelled} from '../openSoundSlice.ts';
import {selectWaitingConfig} from '../selectors.ts';
import {soundOpened} from '../sound-opened.ts';

function ReplaceDialog() {
  const waitingConfig: SoundConfig | null = useAppSelector(selectWaitingConfig);
  const dispatch: AppDispatch = useAppDispatch();

  function cancel(): void {
    dispatch(replaceCancelled());
  }

  function replace(): void {
    if (waitingConfig !== null) {
      dispatch(soundOpened(waitingConfig));
    }
  }

  return (
    <ModalDialog
      title="Replace the current sound?"
      isOpen={waitingConfig !== null}
      onClose={cancel}
    >
      <div className="dialog-buttons">
        <button type="button" className="glow-button" onClick={cancel}>
          Cancel
        </button>
        <button type="button" className="glow-button" onClick={replace}>
          Replace
        </button>
      </div>
    </ModalDialog>
  );
}

export default ReplaceDialog;
