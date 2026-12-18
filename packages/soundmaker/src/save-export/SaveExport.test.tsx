import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../store/store.ts';
import type {DownloadedFile} from './download/Download.ts';
import {DownloadContext} from './download/DownloadContext.ts';
import SaveExport from './SaveExport.tsx';

function renderRow(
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
        <SaveExport />
      </DownloadContext>
    </Provider>,
  );
}

function nameField(): HTMLInputElement {
  return screen.getByLabelText('Name');
}

function exportWavButton(): HTMLButtonElement {
  return screen.getByRole('button', {name: 'Export WAV'});
}

function saveJsonButton(): HTMLButtonElement {
  return screen.getByRole('button', {name: 'Save JSON'});
}

describe('SaveExport', () => {
  it('opens with the name "sound" and both buttons enabled', () => {
    renderRow([]);

    expect([
      nameField().value,
      exportWavButton().disabled,
      saveJsonButton().disabled,
    ]).toStrictEqual(['sound', false, false]);
  });

  it('downloads the sound as sound.wav on Export WAV: a WAV of 44 header bytes and 17 640 samples of 2 bytes', () => {
    const downloads: DownloadedFile[] = [];
    renderRow(downloads);

    fireEvent.click(exportWavButton());

    expect(
      downloads.map((file: DownloadedFile) => [
        file.fileName,
        file.mimeType,
        file.contents.length,
      ]),
    ).toStrictEqual([['sound.wav', 'audio/wav', 44 + 17640 * 2]]);
  });

  it('downloads the config as sound.json on Save JSON', () => {
    const downloads: DownloadedFile[] = [];
    renderRow(downloads);

    fireEvent.click(saveJsonButton());

    expect(
      downloads.map((file: DownloadedFile) => [
        file.fileName,
        file.mimeType,
        JSON.parse(String(file.contents)).format,
      ]),
    ).toStrictEqual([
      ['sound.json', 'application/json', 'sounds-of-arcade-sound'],
    ]);
  });

  it('names both files after the typed name, with characters a file name cannot hold as -, and keeps the name as typed in the JSON: " hit/2 "', () => {
    const downloads: DownloadedFile[] = [];
    renderRow(downloads);

    fireEvent.change(nameField(), {target: {value: ' hit/2 '}});
    fireEvent.click(exportWavButton());
    fireEvent.click(saveJsonButton());

    expect([
      downloads.map((file: DownloadedFile) => file.fileName),
      JSON.parse(String(downloads[1]?.contents)).name,
    ]).toStrictEqual([['hit-2.wav', 'hit-2.json'], ' hit/2 ']);
  });

  it('greys out both buttons while the name is only spaces', () => {
    renderRow([]);

    fireEvent.change(nameField(), {target: {value: '   '}});

    expect([
      exportWavButton().disabled,
      saveJsonButton().disabled,
    ]).toStrictEqual([true, true]);
  });
});
