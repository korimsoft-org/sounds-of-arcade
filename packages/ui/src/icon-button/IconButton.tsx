import Icon, {type IconName} from '../icon/Icon.tsx';
import './IconButton.css';

export const IconButtonColor = {
  Cyan: 'cyan',
  Magenta: 'magenta',
} as const;

export type IconButtonColor =
  (typeof IconButtonColor)[keyof typeof IconButtonColor];

type IconButtonProps = {
  icon: IconName;
  label: string;
  title?: string;
  color?: IconButtonColor;
  disabled?: boolean;
  onClick: () => void;
};

function IconButton(props: IconButtonProps) {
  const colorClass: string =
    props.color === IconButtonColor.Magenta ? ' is-magenta' : '';

  return (
    <button
      type="button"
      className={`glow-button${colorClass} icon-button`}
      aria-label={props.label}
      title={props.title ?? props.label}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      <Icon name={props.icon} />
    </button>
  );
}

export default IconButton;
