import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {masterLevelSet} from '../mixer/masterLevelSlice.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import type {DownloadedFile} from './download/Download.ts';
import {DownloadContext} from './download/DownloadContext.ts';
import type {Export} from './exportSlice.ts';
import {selectHasUnsavedChanges} from './selectors.ts';
import {type ExportState, useExport} from './useExport.ts';

type ExportHook = RenderHookResult<ExportState, unknown>;

type GivenHook = {
  hook: ExportHook;
  downloads: DownloadedFile[];
  store: AppStore;
};

function renderExport(exportSettings: Export): GivenHook {
  const store: AppStore = createAppStore({export: exportSettings});
  const downloads: DownloadedFile[] = [];

  const hook: ExportHook = renderHook(useExport, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>
        <DownloadContext
          value={(file: DownloadedFile): void => {
            downloads.push(file);
          }}
        >
          {children}
        </DownloadContext>
      </Provider>
    ),
  });

  return {hook, downloads, store};
}

function fileTypes(downloads: DownloadedFile[]): string[][] {
  return downloads.map((file: DownloadedFile): string[] => [
    file.fileName,
    file.mimeType,
  ]);
}

const closedJump: Export = {
  isDialogOpen: false,
  name: 'jump',
  isWavPicked: true,
  isJsonPicked: true,
};

const openJump: Export = {...closedJump, isDialogOpen: true};

describe('useExport', () => {
  it('reads the export settings from the store, and that a named sound with a file type picked can be downloaded', () => {
    const {hook}: GivenHook = renderExport(closedJump);

    expect([
      hook.result.current.isDialogOpen,
      hook.result.current.name,
      hook.result.current.isWavPicked,
      hook.result.current.isJsonPicked,
      hook.result.current.canDownload,
    ]).toStrictEqual([false, 'jump', true, true, true]);
  });

  it('opens and closes the dialog', () => {
    const {hook}: GivenHook = renderExport(closedJump);

    act(() => hook.result.current.actions.open());
    const isOpenAfterOpen: boolean = hook.result.current.isDialogOpen;
    act(() => hook.result.current.actions.close());

    expect([isOpenAfterOpen, hook.result.current.isDialogOpen]).toStrictEqual([
      true,
      false,
    ]);
  });

  it('takes the typed name and the picked file types', () => {
    const {hook}: GivenHook = renderExport(openJump);

    act(() => {
      hook.result.current.actions.typeName('laser');
      hook.result.current.actions.pickWav(false);
      hook.result.current.actions.pickJson(false);
    });

    expect([
      hook.result.current.name,
      hook.result.current.isWavPicked,
      hook.result.current.isJsonPicked,
    ]).toStrictEqual(['laser', false, false]);
  });

  it('downloads jump.wav and jump.json with both picked, and closes the dialog', () => {
    const {hook, downloads}: GivenHook = renderExport(openJump);

    act(() => hook.result.current.actions.download());

    expect([
      fileTypes(downloads),
      hook.result.current.isDialogOpen,
    ]).toStrictEqual([
      [
        ['jump.wav', 'audio/wav'],
        ['jump.json', 'application/json'],
      ],
      false,
    ]);
  });

  it('downloads only jump.wav with JSON not picked', () => {
    const {hook, downloads}: GivenHook = renderExport({
      ...openJump,
      isJsonPicked: false,
    });

    act(() => hook.result.current.actions.download());

    expect(fileTypes(downloads)).toStrictEqual([['jump.wav', 'audio/wav']]);
  });

  it('downloads nothing and keeps the dialog open while the name is blank', () => {
    const {hook, downloads}: GivenHook = renderExport({
      ...openJump,
      name: '   ',
    });

    act(() => hook.result.current.actions.download());

    expect([downloads.length, hook.result.current.isDialogOpen]).toStrictEqual([
      0,
      true,
    ]);
  });

  it.each([
    {isJsonPicked: true, hasUnsavedChanges: false},
    {isJsonPicked: false, hasUnsavedChanges: true},
  ])(
    'after a changed design is exported with JSON picked $isJsonPicked, it has unsaved changes: $hasUnsavedChanges',
    ({isJsonPicked, hasUnsavedChanges}) => {
      const {hook, store}: GivenHook = renderExport({
        ...openJump,
        isJsonPicked,
      });
      act(() => {
        store.dispatch(masterLevelSet(0.2));
      });

      act(() => hook.result.current.actions.download());

      expect(selectHasUnsavedChanges(store.getState())).toBe(hasUnsavedChanges);
    },
  );
});
