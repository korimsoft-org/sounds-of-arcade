import {type ChangeEvent, type RefObject, useRef} from 'react';
import Icon, {IconName} from '../../icon/Icon.tsx';
import {type OpenFiles, useOpenFiles} from '../useOpenFiles.ts';
import './OpenButton.css';

const openButtonLabel: string = 'Open';

function OpenButton() {
  const pickerRef: RefObject<HTMLInputElement | null> =
    useRef<HTMLInputElement>(null);
  const openFiles: OpenFiles = useOpenFiles();

  function showPicker(): void {
    pickerRef.current?.click();
  }

  function openPicked(event: ChangeEvent<HTMLInputElement>): void {
    void openFiles(Array.from(event.target.files ?? []));
    // Emptied, so picking the same file again is a change too.
    event.target.value = '';
  }

  return (
    <>
      <button
        type="button"
        className="glow-button open-button"
        aria-label={openButtonLabel}
        title={openButtonLabel}
        onClick={showPicker}
      >
        <Icon name={IconName.Import} />
      </button>
      <input
        ref={pickerRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={openPicked}
      />
    </>
  );
}

export default OpenButton;
