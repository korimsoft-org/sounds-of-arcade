import {createContext} from 'react';
import type {Download} from './Download.ts';
import {browserDownload} from './browser-download.ts';

export const DownloadContext = createContext<Download>(browserDownload);
