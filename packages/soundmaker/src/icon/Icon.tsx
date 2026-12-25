import './Icon.css';

export const IconName = {
  Play: 'play',
  Stop: 'stop',
  Export: 'export',
  Import: 'import',
} as const;

export type IconName = (typeof IconName)[keyof typeof IconName];

const paths: Record<IconName, string> = {
  [IconName.Play]: 'M8 5v14l11-7z',
  [IconName.Stop]: 'M6 6h12v12H6z',
  [IconName.Export]: 'M12 4l5 5h-3v6h-4V9H7zM5 12h3v5h8v-5h3v8H5z',
  [IconName.Import]: 'M12 15l5-5h-3V4h-4v6H7zM5 12h3v5h8v-5h3v8H5z',
};

type IconProps = {
  name: IconName;
};

function Icon(props: IconProps) {
  return (
    <svg
      className="icon"
      data-icon={props.name}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={paths[props.name]} />
    </svg>
  );
}

export default Icon;
