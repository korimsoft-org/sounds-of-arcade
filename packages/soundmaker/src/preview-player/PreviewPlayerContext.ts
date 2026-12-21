import {createContext, useContext} from 'react';
import type {PreviewPlayerActions} from './usePreviewPlayer.ts';

export const PreviewPlayerContext = createContext<PreviewPlayerActions | null>(
  null,
);

export function usePreviewPlayerActions(): PreviewPlayerActions {
  const actions: PreviewPlayerActions | null = useContext(PreviewPlayerContext);
  if (actions === null) {
    throw new Error(
      'The play controls need a PreviewPlayerProvider above them',
    );
  }

  return actions;
}
