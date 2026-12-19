import {afterEach, describe, expect, it, jest} from '@jest/globals';
import {browserDownload} from './browser-download.ts';

type ClickedLink = {href: string; download: string};

describe('browserDownload', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('clicks a link to the file as a blob, named after the file, and frees the blob afterwards', async () => {
    jest.useFakeTimers();
    const blobs: Blob[] = [];
    const clickedLinks: ClickedLink[] = [];
    // jsdom has no object URLs.
    URL.createObjectURL = (blob: Blob): string => {
      blobs.push(blob);
      return 'blob:sound';
    };
    const revoked: string[] = [];
    URL.revokeObjectURL = (url: string): void => {
      revoked.push(url);
    };
    jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement): void {
        clickedLinks.push({href: this.href, download: this.download});
      });

    browserDownload({
      fileName: 'jump.json',
      contents: '{}',
      mimeType: 'application/json',
    });
    const revokedBeforeTimers: string[] = [...revoked];
    jest.runAllTimers();

    expect([
      clickedLinks,
      blobs[0]?.type,
      await blobs[0]?.text(),
      revokedBeforeTimers,
      revoked,
    ]).toStrictEqual([
      [{href: 'blob:sound', download: 'jump.json'}],
      'application/json',
      '{}',
      [],
      ['blob:sound'],
    ]);
  });
});
