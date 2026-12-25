import Icon, {type IconName} from '../icon/Icon.tsx';
import './IconButton.css';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onClick: () => void;
};

function IconButton(props: IconButtonProps) {
  return (
    <button
      type="button"
      className="glow-button icon-button"
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
    >
      <Icon name={props.icon} />
    </button>
  );
}

export default IconButton;
