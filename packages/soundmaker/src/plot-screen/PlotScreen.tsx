import type {CSSProperties, ReactNode} from 'react';
import './PlotScreen.css';

type PlotScreenProps = {
  gridRows: number;
  className?: string;
  children: ReactNode;
};

function PlotScreen(props: PlotScreenProps) {
  const className: string =
    props.className === undefined
      ? 'plot-screen'
      : `plot-screen ${props.className}`;
  const style: CSSProperties & {'--grid-rows': number} = {
    '--grid-rows': props.gridRows,
  };

  return (
    <div className={className} style={style}>
      {props.children}
    </div>
  );
}

export default PlotScreen;
