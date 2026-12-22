import {selectIsClipping} from '../../sound/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import './ClipDiode.css';

function ClipDiode() {
  const isClipping: boolean = useAppSelector(selectIsClipping);

  return (
    <div className="clip-diode" title="Lit while the mix clips">
      <span
        className={isClipping ? 'clip-diode-lamp is-lit' : 'clip-diode-lamp'}
        role="status"
      >
        {isClipping && 'The mix clips'}
      </span>
      <span aria-hidden="true">Clip</span>
    </div>
  );
}

export default ClipDiode;
