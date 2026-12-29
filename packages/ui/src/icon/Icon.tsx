import './Icon.css';

export const IconName = {
  Play: 'play',
  Stop: 'stop',
  Export: 'export',
  Import: 'import',
  Trashcan: 'trashcan',
  Close: 'close',
} as const;

export type IconName = (typeof IconName)[keyof typeof IconName];

const paths: Record<IconName, string> = {
  [IconName.Play]: 'M8 5v14l11-7z',
  [IconName.Stop]: 'M6 6h12v12H6z',
  [IconName.Export]: 'M12 4l5 5h-3v6h-4V9H7zM5 12h3v5h8v-5h3v8H5z',
  [IconName.Import]: 'M12 15l5-5h-3V4h-4v6H7zM5 12h3v5h8v-5h3v8H5z',
  [IconName.Trashcan]:
    'M9 3h6l1 2h4v2H4V5h4zM6 8h12l-1 13H7zM9.5 10.5v8H11v-8zM13 10.5v8h1.5v-8z',
  [IconName.Close]:
    'M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z',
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
