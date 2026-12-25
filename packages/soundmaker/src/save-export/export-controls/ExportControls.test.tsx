import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../../oscillator-box/settings.ts';

import {
  type EnvelopeSettings,
  initialSettings as initialEnvelopeSettings,
} from '../../envelope-box/settings.ts';
import {openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import type {DownloadedFile} from '../download/Download.ts';
import {DownloadContext} from '../download/DownloadContext.ts';
import ExportControls from './ExportControls.tsx';

// Only the length of the tone, the release and the sample rate decide the length of the sound.
const halfSecondTone: OscillatorSettings = {
  ...initialOscillatorSettings,
  length: 0.5,
};

const shortRelease: EnvelopeSettings = {
  ...initialEnvelopeSettings,
  release: {seconds: 0.3, bend: 1},
};

function renderControls(
  downloads: DownloadedFile[],
  store: AppStore = createAppStore(),
): void {
  render(
    <Provider store={store}>
      <DownloadContext
        value={(file: DownloadedFile): void => {
          downloads.push(file);
        }}
      >
        <ExportControls />
      </DownloadContext>
    </Provider>,
  );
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

function fileNames(downloads: DownloadedFile[]): string[] {
  return downloads.map((file: DownloadedFile): string => file.fileName);
}

function openDialog(): void {
  fireEvent.click(button('Export'));
}

describe('ExportControls', () => {
  it('opens with the Export button (the export icon) and the dialog closed', () => {
    renderControls([]);

    expect([
      button('Export').querySelector('svg')?.dataset.icon,
      exportDialog().open,
    ]).toStrictEqual(['export', false]);
  });

  it('opens the dialog on Export, with the name "sound" and both WAV and JSON ticked', () => {
    renderControls([]);

    openDialog();

    expect([
      exportDialog().open,
      nameField().value,
      checkbox('WAV').checked,
      checkbox('JSON').checked,
    ]).toStrictEqual([true, 'sound', true, true]);
  });

  it('downloads sound.wav and sound.json on Download, and closes the dialog', () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    openDialog();

    fireEvent.click(button('Download'));

    expect([
      downloads.map((file: DownloadedFile) => [file.fileName, file.mimeType]),
      exportDialog().open,
    ]).toStrictEqual([
      [
        ['sound.wav', 'audio/wav'],
        ['sound.json', 'application/json'],
      ],
      false,
    ]);
  });

  it('writes the WAV of a 0.5 s tone and a 0.3 s release at 22 050 Hz: 44 header bytes and 17 640 samples of 2 bytes', () => {
    const downloads: DownloadedFile[] = [];
    renderControls(
      downloads,
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: halfSecondTone,
            envelope: shortRelease,
          },
        ]),
      }),
    );
    openDialog();

    fireEvent.click(button('Download'));

    expect(downloads[0]?.contents.length).toBe(44 + 17640 * 2);
  });

  it.each([
    ['WAV', ['sound.json']],
    ['JSON', ['sound.wav']],
  ])(
    'downloads only the other file with %s unticked',
    (unticked: string, downloaded: string[]) => {
      const downloads: DownloadedFile[] = [];
      renderControls(downloads);
      openDialog();

      fireEvent.click(checkbox(unticked));
      fireEvent.click(button('Download'));

      expect(fileNames(downloads)).toStrictEqual(downloaded);
    },
  );

  it('names the files after the typed name, with characters a file name cannot hold as -, and keeps the name as typed in the JSON: " hit/2 "', () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    openDialog();

    fireEvent.change(nameField(), {target: {value: ' hit/2 '}});
    fireEvent.click(button('Download'));

    expect([
      fileNames(downloads),
      JSON.parse(String(downloads[1]?.contents)).name,
    ]).toStrictEqual([['hit-2.wav', 'hit-2.json'], ' hit/2 ']);
  });

  it.each([
    [
      'the name is only spaces',
      (): void => {
        fireEvent.change(nameField(), {target: {value: '   '}});
      },
    ],
    [
      'neither WAV nor JSON is ticked',
      (): void => {
        fireEvent.click(checkbox('WAV'));
        fireEvent.click(checkbox('JSON'));
      },
    ],
  ])('greys out Download while %s', (_case: string, change: () => void) => {
    renderControls([]);
    openDialog();

    change();

    expect(button('Download').disabled).toBe(true);
  });

  it('closes the dialog on Cancel without downloading, and keeps the name and the ticks for the next time', () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    openDialog();
    fireEvent.change(nameField(), {target: {value: 'jump'}});
    fireEvent.click(checkbox('JSON'));

    fireEvent.click(button('Cancel'));
    const isOpenAfterCancel: boolean = exportDialog().open;
    openDialog();

    expect([
      isOpenAfterCancel,
      downloads.length,
      nameField().value,
      checkbox('JSON').checked,
    ]).toStrictEqual([false, 0, 'jump', false]);
  });

  it('closes the dialog when the browser closes it, as on Escape', () => {
    renderControls([]);
    openDialog();

    act(() => exportDialog().close());
    openDialog();

    expect(exportDialog().open).toBe(true);
  });
});
