import type {ReactNode} from 'react';
import {PlayPreviewContext} from './PlayPreviewContext.ts';
import {type PlayPreviewState, usePlayPreview} from './usePlayPreview.ts';

type PlayPreviewProviderProps = {
  children: ReactNode;
};

// One player for the whole app, so every set of play controls plays, stops and loops the same sound, and closing a box does not cut it off.
function PlayPreviewProvider(props: PlayPreviewProviderProps) {
  const {actions}: PlayPreviewState = usePlayPreview();

  return (
    <PlayPreviewContext value={actions}>{props.children}</PlayPreviewContext>
  );
}

export default PlayPreviewProvider;
