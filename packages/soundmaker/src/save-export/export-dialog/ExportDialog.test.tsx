import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {masterLevelSet} from '../../mixer/masterLevelSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import type {DownloadedFile} from '../download/Download.ts';
import {DownloadContext} from '../download/DownloadContext.ts';
import ExportDialog from './ExportDialog.tsx';
import type {Export} from '../exportSlice.ts';
import {selectHasUnsavedChanges} from '../selectors.ts';

const openJump: Export = {
  isDialogOpen: true,
  name: 'jump',
  isWavPicked: true,
  isJsonPicked: false,
};

function renderDialog(
  exportSettings: Export,
  downloads: DownloadedFile[] = [],
): AppStore {
  const store: AppStore = createAppStore({export: exportSettings});
  render(
    <Provider store={store}>
      <DownloadContext
        value={(file: DownloadedFile): void => {
          downloads.push(file);
        }}
      >
        <ExportDialog />
      </DownloadContext>
    </Provider>,
  );
  return store;
}

function exportDialog(): HTMLDialogElement {
  return screen.getByRole('dialog', {hidden: true});
}

function button(name: string): HTMLButtonElement {
  return screen.getByRole('button', {name, hidden: true});
}

function checkbox(name: string): HTMLInputElement {
  return screen.getByRole('checkbox', {name, hidden: true});
}

function nameField(): HTMLInputElement {
  return screen.getByLabelText('Name');
}

describe('ExportDialog', () => {
  it('stays closed while the store has it closed', () => {
    renderDialog({...openJump, isDialogOpen: false});

    expect(exportDialog().open).toBe(false);
  });

  it('opens as the store has it, titled Export, with the name and the ticks of the store', () => {
    renderDialog(openJump);

    expect([
      exportDialog().open,
      screen.getByRole('heading', {name: 'Export'}).textContent,
      nameField().value,
      checkbox('WAV').checked,
      checkbox('JSON').checked,
    ]).toStrictEqual([true, 'Export', 'jump', true, false]);
  });

  it('puts the typed name and the ticks into the store', () => {
    const store: AppStore = renderDialog(openJump);

    fireEvent.change(nameField(), {target: {value: 'laser'}});
    fireEvent.click(checkbox('WAV'));
    fireEvent.click(checkbox('JSON'));

    expect(store.getState().export).toStrictEqual({
      isDialogOpen: true,
      name: 'laser',
      isWavPicked: false,
      isJsonPicked: true,
    });
  });

  it('downloads the picked jump.wav on Download and closes', () => {
    const downloads: DownloadedFile[] = [];
    renderDialog(openJump, downloads);

    fireEvent.click(button('Download'));

    expect([
      downloads.map((file: DownloadedFile): string => file.fileName),
      exportDialog().open,
    ]).toStrictEqual([['jump.wav'], false]);
  });

  it('greys out Download while the name is blank', () => {
    renderDialog({...openJump, name: '  '});

    expect(button('Download').disabled).toBe(true);
  });

  it('downloads nothing and stays open when the form is submitted with a blank name', () => {
    const downloads: DownloadedFile[] = [];
    renderDialog({...openJump, name: '   '}, downloads);

    fireEvent.submit(nameField());

    expect([downloads.length, exportDialog().open]).toStrictEqual([0, true]);
  });

  it.each([
    {isJsonPicked: true, hasUnsavedChanges: false},
    {isJsonPicked: false, hasUnsavedChanges: true},
  ])(
    'after a changed design is exported with JSON picked $isJsonPicked, it has unsaved changes: $hasUnsavedChanges',
    ({
      isJsonPicked,
      hasUnsavedChanges,
    }: {
      isJsonPicked: boolean;
      hasUnsavedChanges: boolean;
    }) => {
      const store: AppStore = renderDialog({...openJump, isJsonPicked});
      act(() => {
        store.dispatch(masterLevelSet(0.2));
      });

      fireEvent.click(button('Download'));

      expect(selectHasUnsavedChanges(store.getState())).toBe(hasUnsavedChanges);
    },
  );

  it('closes on Cancel without downloading', () => {
    const downloads: DownloadedFile[] = [];
    const store: AppStore = renderDialog(openJump, downloads);

    fireEvent.click(button('Cancel'));

    expect([
      exportDialog().open,
      store.getState().export.isDialogOpen,
      downloads.length,
    ]).toStrictEqual([false, false, 0]);
  });

  it('marks itself closed in the store when the browser closes it, as on Escape', () => {
    const store: AppStore = renderDialog(openJump);

    act(() => exportDialog().close());

    expect(store.getState().export.isDialogOpen).toBe(false);
  });
});
