import type {DownloadedFile} from './Download.ts';

export function browserDownload(file: DownloadedFile): void {
  const url: string = URL.createObjectURL(
    new Blob([file.contents], {type: file.mimeType}),
  );
  const link: HTMLAnchorElement = document.createElement('a');
  link.href = url;
  link.download = file.fileName;
  link.click();
  // Revoked after the click has been handled: some browsers start the download only once the click event is over.
  setTimeout(() => URL.revokeObjectURL(url));
}
