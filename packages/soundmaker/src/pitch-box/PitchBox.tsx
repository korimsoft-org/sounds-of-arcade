import type {ChangeEvent} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import {slideSecondsLimits} from '../oscillator-box/settings.ts';
import {
  type OscillatorBoxState,
  useOscillatorBox,
} from '../oscillator-box/useOscillatorBox.ts';
import Panel from '../panel/Panel.tsx';

const frequencyStep: number = 1;

const slideSecondsStep: number = 0.01;

const bendStep: number = 0.1;

function PitchBox() {
  const {settings, actions}: OscillatorBoxState = useOscillatorBox();

  function switchSlide(event: ChangeEvent<HTMLInputElement>): void {
    actions.switchSlide(event.target.checked);
  }

  return (
    <Panel title="Pitch">
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={settings.slide.active}
          onChange={switchSlide}
        />
        Slide
      </label>
      <NumberField
        label="Slide to (Hz)"
        disabled={!settings.slide.active}
        limits={settings.range}
        step={frequencyStep}
        value={settings.slide.frequency}
        onCommit={actions.setSlideFrequency}
      />
      <NumberField
        label="Slide time (s)"
        disabled={!settings.slide.active}
        limits={slideSecondsLimits}
        step={slideSecondsStep}
        value={settings.slide.seconds}
        onCommit={actions.setSlideSeconds}
      />
      <NumberField
        label="Slide bend"
        disabled={!settings.slide.active}
        limits={bendLimits}
        step={bendStep}
        value={settings.slide.bend}
        onCommit={actions.setSlideBend}
      />
    </Panel>
  );
}

export default PitchBox;
