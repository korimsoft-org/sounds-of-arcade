import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {SampleRate, sampleRatePicked} from '../sampleRateSlice.ts';
import {selectSampleRate} from '../selectors.ts';

const sampleRates: SampleRate[] = Object.values(SampleRate);

const sampleRateNames: Record<SampleRate, string> = {
  [SampleRate.Hz11025]: '11 025 Hz',
  [SampleRate.Hz22050]: '22 050 Hz',
  [SampleRate.Hz32000]: '32 000 Hz',
  [SampleRate.Hz44100]: '44 100 Hz',
};

function SampleRateChoice() {
  const pickedSampleRate: SampleRate = useAppSelector(selectSampleRate);
  const dispatch: AppDispatch = useAppDispatch();

  function pick(sampleRate: SampleRate): void {
    dispatch(sampleRatePicked(sampleRate));
  }

  return (
    <fieldset className="choices">
      <legend>Sample rate</legend>
      {sampleRates.map((sampleRate: SampleRate) => (
        <label key={sampleRate}>
          <input
            type="radio"
            name="sample-rate"
            value={sampleRate}
            checked={pickedSampleRate === sampleRate}
            onChange={() => pick(sampleRate)}
          />
          {sampleRateNames[sampleRate]}
        </label>
      ))}
    </fieldset>
  );
}

export default SampleRateChoice;
