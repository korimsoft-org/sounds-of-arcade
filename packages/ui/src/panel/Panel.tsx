import type {ReactNode} from 'react';
import './Panel.css';

type PanelProps = {
  title: string;
  className?: string;
  children: ReactNode;
};

function Panel(props: PanelProps) {
  const className: string = `panel ${props.className ?? ''}`.trimEnd();

  return (
    <section className={className} aria-label={props.title}>
      <h2 className="panel-title">{props.title}</h2>
      {props.children}
    </section>
  );
}

export default Panel;
