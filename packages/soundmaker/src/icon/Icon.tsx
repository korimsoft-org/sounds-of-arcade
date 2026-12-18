import './Icon.css';

export const IconName = {
  Play: 'play',
  Stop: 'stop',
  Export: 'export',
} as const;

export type IconName = (typeof IconName)[keyof typeof IconName];

const paths: Record<IconName, string> = {
  [IconName.Play]: 'M8 5v14l11-7z',
  [IconName.Stop]: 'M6 6h12v12H6z',
  [IconName.Export]:
    'M11 3h2v10.17l3.59-3.58L18 11l-6 6-6-6 1.41-1.41L11 13.17V3zM5 19h14v2H5z',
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
