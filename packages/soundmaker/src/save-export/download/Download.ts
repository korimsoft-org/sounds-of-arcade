export type DownloadedFile = {
  fileName: string;
  contents: string | Uint8Array<ArrayBuffer>;
  mimeType: string;
};

export type Download = (file: DownloadedFile) => void;
