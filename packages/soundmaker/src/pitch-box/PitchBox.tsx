import type {Interval} from 'korimsoft-korimath';
import type {ChangeEvent} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import {
  slideBendSet,
  slideFrequencySet,
  slideSecondsSet,
  slideSwitched,
} from '../oscillator-box/oscillatorSlice.ts';
import {
  type PitchSlide,
  slideSecondsLimits,
} from '../oscillator-box/settings.ts';
import Panel from '../panel/Panel.tsx';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {selectPitchSlide, selectPitchSlideLimits} from './selectors.ts';

const frequencyStep: number = 1;

const slideSecondsStep: number = 0.01;

const bendStep: number = 0.1;

function PitchBox() {
  const slide: PitchSlide = useAppSelector(selectPitchSlide);
  const slideLimits: Interval = useAppSelector(selectPitchSlideLimits);
  const dispatch: AppDispatch = useAppDispatch();

  function switchSlide(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(slideSwitched(event.target.checked));
  }

  function setSlideFrequency(hertz: number): void {
    dispatch(slideFrequencySet(hertz));
  }

  function setSlideSeconds(seconds: number): void {
    dispatch(slideSecondsSet(seconds));
  }

  function setSlideBend(bend: number): void {
    dispatch(slideBendSet(bend));
  }

  return (
    <Panel title="Pitch">
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={slide.active}
          onChange={switchSlide}
        />
        Slide
      </label>
      <NumberField
        label="Slide to (Hz)"
        disabled={!slide.active}
        limits={slideLimits}
        step={frequencyStep}
        value={slide.frequency}
        onCommit={setSlideFrequency}
      />
      <NumberField
        label="Slide time (s)"
        disabled={!slide.active}
        limits={slideSecondsLimits}
        step={slideSecondsStep}
        value={slide.seconds}
        onCommit={setSlideSeconds}
      />
      <NumberField
        label="Slide bend"
        disabled={!slide.active}
        limits={bendLimits}
        step={bendStep}
        value={slide.bend}
        onCommit={setSlideBend}
      />
    </Panel>
  );
}

export default PitchBox;
