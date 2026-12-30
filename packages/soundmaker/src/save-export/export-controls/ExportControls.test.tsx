import {describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {extractAProperty} from 'korimsoft-tyfun';
import {
  button,
  checkbox,
  exportDialog,
  nameField,
} from '../../fixtures/export-dialog.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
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
  renderWithStore(
    <DownloadContext
      value={(file: DownloadedFile): void => {
        downloads.push(file);
      }}
    >
      <ExportControls />
    </DownloadContext>,
    store,
  );
}

function fileNames(downloads: DownloadedFile[]): string[] {
  return downloads.map(extractAProperty<DownloadedFile, string>('fileName'));
}

async function openDialog(): Promise<void> {
  await userEvent.click(button('Export'));
}

describe('ExportControls', () => {
  it('opens with the Export button (the export icon) and the dialog closed', () => {
    renderControls([]);

    expect([
      button('Export').querySelector('svg')?.dataset.icon,
      exportDialog().open,
    ]).toStrictEqual(['export', false]);
  });

  it('opens the dialog on Export, with the name "sound" and both WAV and JSON ticked', async () => {
    renderControls([]);

    await openDialog();

    expect([
      exportDialog().open,
      nameField().value,
      checkbox('WAV').checked,
      checkbox('JSON').checked,
    ]).toStrictEqual([true, 'sound', true, true]);
  });

  it('downloads sound.wav and sound.json on Download, and closes the dialog', async () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    await openDialog();

    await userEvent.click(button('Download'));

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

  it('writes the WAV of a 0.5 s tone and a 0.3 s release at 22 050 Hz: 44 header bytes and 17 640 samples of 2 bytes', async () => {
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
    await openDialog();

    await userEvent.click(button('Download'));

    expect(downloads[0]?.contents.length).toBe(44 + 17640 * 2);
  });

  it.each([
    ['WAV', ['sound.json']],
    ['JSON', ['sound.wav']],
  ])(
    'downloads only the other file with %s unticked',
    async (unticked: string, downloaded: string[]) => {
      const downloads: DownloadedFile[] = [];
      renderControls(downloads);
      await openDialog();

      await userEvent.click(checkbox(unticked));
      await userEvent.click(button('Download'));

      expect(fileNames(downloads)).toStrictEqual(downloaded);
    },
  );

  it('names the files after the typed name, with characters a file name cannot hold as -, and keeps the name as typed in the JSON: " hit/2 "', async () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    await openDialog();

    await userEvent.clear(nameField());
    await userEvent.type(nameField(), ' hit/2 ');
    await userEvent.click(button('Download'));

    expect([
      fileNames(downloads),
      JSON.parse(String(downloads[1]?.contents)).name,
    ]).toStrictEqual([['hit-2.wav', 'hit-2.json'], ' hit/2 ']);
  });

  it.each([
    [
      'the name is only spaces',
      async (): Promise<void> => {
        await userEvent.clear(nameField());
        await userEvent.type(nameField(), '   ');
      },
    ],
    [
      'neither WAV nor JSON is ticked',
      async (): Promise<void> => {
        await userEvent.click(checkbox('WAV'));
        await userEvent.click(checkbox('JSON'));
      },
    ],
  ])(
    'greys out Download while %s',
    async (_case: string, change: () => Promise<void>) => {
      renderControls([]);
      await openDialog();

      await change();

      expect(button('Download').disabled).toBe(true);
    },
  );

  it('closes the dialog on Cancel without downloading, and keeps the name and the ticks for the next time', async () => {
    const downloads: DownloadedFile[] = [];
    renderControls(downloads);
    await openDialog();
    await userEvent.clear(nameField());
    await userEvent.type(nameField(), 'jump');
    await userEvent.click(checkbox('JSON'));

    await userEvent.click(button('Cancel'));
    const isOpenAfterCancel: boolean = exportDialog().open;
    await openDialog();

    expect([
      isOpenAfterCancel,
      downloads.length,
      nameField().value,
      checkbox('JSON').checked,
    ]).toStrictEqual([false, 0, 'jump', false]);
  });

  it('closes the dialog when the browser closes it, as on Escape', async () => {
    renderControls([]);
    await openDialog();

    act(() => exportDialog().close());
    await openDialog();

    expect(exportDialog().open).toBe(true);
  });
});
