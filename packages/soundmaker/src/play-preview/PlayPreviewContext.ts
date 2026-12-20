import {createContext, useContext} from 'react';
import type {PlayPreviewActions} from './usePlayPreview.ts';

export const PlayPreviewContext = createContext<PlayPreviewActions | null>(
  null,
);

export function usePlayPreviewActions(): PlayPreviewActions {
  const actions: PlayPreviewActions | null = useContext(PlayPreviewContext);
  if (actions === null) {
    throw new Error('The play controls need a PlayPreviewProvider above them');
  }

  return actions;
}
