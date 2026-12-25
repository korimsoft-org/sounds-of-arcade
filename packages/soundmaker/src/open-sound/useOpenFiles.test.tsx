import {describe, expect, it} from '@jest/globals';
import {act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {masterLevelSet} from '../mixer/masterLevelSlice.ts';
import {selectSoundConfig} from '../save-export/selectors.ts';
import {type SoundConfig, toConfigJson} from '../save-export/sound-config.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {type OpenFiles, useOpenFiles} from './useOpenFiles.ts';

const jump: SoundConfig = {
  ...selectSoundConfig(createAppStore().getState()),
  name: 'jump',
  masterLevel: 0.7,
};

const jumpFile: File = new File([toConfigJson(jump)], 'jump.json');

async function openFiles(store: AppStore, files: File[]): Promise<void> {
  const open: OpenFiles = renderHook(useOpenFiles, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  }).result.current;
  await act(() => open(files));
}

describe('useOpenFiles', () => {
  it('opens a file at once on an untouched page', async () => {
    const store: AppStore = createAppStore();

    await openFiles(store, [jumpFile]);

    expect(selectSoundConfig(store.getState())).toStrictEqual(jump);
  });

  it('asks first when the design has unsaved changes, and keeps it meanwhile', async () => {
    const store: AppStore = createAppStore();
    store.dispatch(masterLevelSet(0.2));

    await openFiles(store, [jumpFile]);

    expect([
      store.getState().openSound.waitingConfig,
      store.getState().masterLevel,
    ]).toStrictEqual([jump, 0.2]);
  });

  it('commits a value still being typed before it looks for unsaved changes', async () => {
    const store: AppStore = createAppStore();
    const field: HTMLInputElement = document.createElement('input');
    field.addEventListener('blur', () => store.dispatch(masterLevelSet(0.2)));
    document.body.append(field);
    field.focus();

    await openFiles(store, [jumpFile]);
    field.remove();

    expect(store.getState().openSound.waitingConfig).toStrictEqual(jump);
  });

  it('refuses a wrong file without asking, though the design has unsaved changes', async () => {
    const store: AppStore = createAppStore();
    store.dispatch(masterLevelSet(0.2));

    await openFiles(store, [new File(['RIFF'], 'jump.wav')]);

    expect([
      store.getState().openSound,
      store.getState().masterLevel,
    ]).toStrictEqual([
      {waitingConfig: null, refusal: 'This is not a soundmaker file'},
      0.2,
    ]);
  });

  it('refuses what cannot be read, such as a dropped folder', async () => {
    const store: AppStore = createAppStore();
    const folder: File = new File([], 'folder');
    folder.text = () => Promise.reject(new Error('not readable'));

    await openFiles(store, [folder]);

    expect(store.getState().openSound.refusal).toBe(
      'This is not a soundmaker file',
    );
  });

  it('refuses several files at once', async () => {
    const store: AppStore = createAppStore();

    await openFiles(store, [jumpFile, jumpFile]);

    expect([
      store.getState().openSound.refusal,
      store.getState().masterLevel,
    ]).toStrictEqual(['Drop one file at a time', 1]);
  });

  it('changes nothing without a file', async () => {
    const store: AppStore = createAppStore();

    await openFiles(store, []);

    expect(store.getState().openSound).toStrictEqual({
      waitingConfig: null,
      refusal: null,
    });
  });
});
