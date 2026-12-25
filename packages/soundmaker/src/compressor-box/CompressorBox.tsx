import type {ChangeEvent} from 'react';
import NumberField from '../number-field/NumberField.tsx';
import Panel from '../panel/Panel.tsx';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {fieldStep} from '../mixer/settings.ts';
import ClipDiode from './clip-diode/ClipDiode.tsx';
import {compressorSwitched, compressorValueSet} from './compressorSlice.ts';
import {selectCompressor} from './selectors.ts';
import {
  CompressorField,
  type CompressorSettings,
  compressorLimits,
} from './settings.ts';
import './CompressorBox.css';

type FieldLook = {
  field: CompressorField;
  label: string;
  step: number;
};

const ratioStep: number = 0.1;

// Finer than the mixer's fields: a useful attack is a few thousandths of a second.
const secondsStep: number = 0.001;

const fieldLooks: FieldLook[] = [
  {field: CompressorField.Threshold, label: 'Threshold', step: fieldStep},
  {field: CompressorField.Ratio, label: 'Ratio', step: ratioStep},
  {field: CompressorField.Attack, label: 'Attack (s)', step: secondsStep},
  {field: CompressorField.Release, label: 'Release (s)', step: secondsStep},
  {field: CompressorField.MakeupGain, label: 'Makeup gain', step: fieldStep},
];

function CompressorBox() {
  const compressor: CompressorSettings = useAppSelector(selectCompressor);
  const dispatch: AppDispatch = useAppDispatch();

  function switchCompressor(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(compressorSwitched(event.target.checked));
  }

  function setValue(field: CompressorField, value: number): void {
    dispatch(compressorValueSet({field, value}));
  }

  return (
    <Panel title="Compressor" className="compressor-box">
      <div className="compressor-top">
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={compressor.active}
            onChange={switchCompressor}
          />
          Compress
        </label>
        <ClipDiode />
      </div>
      {fieldLooks.map((look: FieldLook) => (
        <NumberField
          key={look.field}
          label={look.label}
          disabled={!compressor.active}
          limits={compressorLimits[look.field]}
          step={look.step}
          value={compressor[look.field]}
          onCommit={(value: number) => setValue(look.field, value)}
        />
      ))}
    </Panel>
  );
}

export default CompressorBox;
