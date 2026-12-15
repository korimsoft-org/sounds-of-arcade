import {useAppSelector} from '../../store/hooks.ts';
import {selectWaveformPoints} from './selectors.ts';

export function useWaveform(): string {
  return useAppSelector(selectWaveformPoints);
}
