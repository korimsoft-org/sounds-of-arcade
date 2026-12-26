import {useEffect} from 'react';

export function useWindowKeyDown(
  onKeyDown: (event: KeyboardEvent) => void,
): void {
  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKeyDown]);
}
