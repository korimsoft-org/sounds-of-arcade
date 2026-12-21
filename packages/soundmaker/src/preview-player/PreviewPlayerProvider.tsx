import type {ReactNode} from 'react';
import {PreviewPlayerContext} from './PreviewPlayerContext.ts';
import {
  type PreviewPlayerActions,
  usePreviewPlayer,
} from './usePreviewPlayer.ts';

type PreviewPlayerProviderProps = {
  children: ReactNode;
};

function PreviewPlayerProvider(props: PreviewPlayerProviderProps) {
  const actions: PreviewPlayerActions = usePreviewPlayer();

  return (
    <PreviewPlayerContext value={actions}>
      {props.children}
    </PreviewPlayerContext>
  );
}

export default PreviewPlayerProvider;
