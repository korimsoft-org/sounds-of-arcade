import type {ReactNode} from 'react';
import './Panel.css';

type PanelProps = {
  title: string;
  className?: string;
  children: ReactNode;
};

function Panel(props: PanelProps) {
  const className: string =
    props.className === undefined ? 'panel' : `panel ${props.className}`;

  return (
    <section className={className} aria-label={props.title}>
      <h2 className="panel-title">{props.title}</h2>
      {props.children}
    </section>
  );
}

export default Panel;
