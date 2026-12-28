import {IconName, IconButton} from 'sounds-of-arcade-ui';
import {type ChangeEvent, type RefObject, useRef} from 'react';
import {type OpenFiles, useOpenFiles} from '../useOpenFiles.ts';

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
      <IconButton icon={IconName.Import} label="Open" onClick={showPicker} />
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
