import {describe, expect, it} from '@jest/globals';
import {renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {
  PreviewPlayerContext,
  usePreviewPlayerActions,
} from './PreviewPlayerContext.ts';
import type {PreviewPlayerActions} from './usePreviewPlayer.ts';

const silentActions: PreviewPlayerActions = {
  play: () => {},
  stop: () => {},
  switchLoop: () => {},
  setLoopPause: () => {},
};

describe('usePreviewPlayerActions', () => {
  it('gives the actions of the context above it', () => {
    expect(
      renderHook(usePreviewPlayerActions, {
        wrapper: ({children}: {children: ReactNode}) => (
          <PreviewPlayerContext value={silentActions}>
            {children}
          </PreviewPlayerContext>
        ),
      }).result.current,
    ).toBe(silentActions);
  });

  it('refuses a component without a provider above it', () => {
    expect(() => renderHook(usePreviewPlayerActions)).toThrow(
      'The play controls need a PreviewPlayerProvider above them',
    );
  });
});
