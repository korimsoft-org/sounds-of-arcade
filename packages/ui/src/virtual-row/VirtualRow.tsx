import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {type ItemRange, itemsInView} from './items-in-view.ts';
import './VirtualRow.css';

type VirtualRowProps = {
  itemCount: number;
  itemWidth: string;
  renderItem: (index: number) => ReactNode;
  // Lies over the items and scrolls with them, such as a playhead.
  overlay?: ReactNode;
  // Gives the page the scrolling element, to scroll it itself.
  scroller?: RefObject<HTMLDivElement | null>;
};

const noItems: ItemRange = {first: 0, last: -1};

function VirtualRow(props: VirtualRowProps) {
  const {itemCount, itemWidth}: VirtualRowProps = props;
  const ownScroller: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);
  const scroller: RefObject<HTMLDivElement | null> =
    props.scroller ?? ownScroller;
  const row: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
  const [drawnItems, setDrawnItems] = useState<ItemRange>(noItems);

  const drawItemsInView = useCallback((): void => {
    if (scroller.current === null || row.current === null) {
      return;
    }
    const range: ItemRange = itemsInView(
      {
        scrollLeft: scroller.current.scrollLeft,
        viewWidth: scroller.current.clientWidth,
        rowWidth: row.current.offsetWidth,
      },
      itemCount,
    );
    setDrawnItems((drawn: ItemRange) =>
      drawn.first === range.first && drawn.last === range.last ? drawn : range,
    );
  }, [itemCount, scroller]);

  useLayoutEffect(() => {
    drawItemsInView();
    window.addEventListener('resize', drawItemsInView);
    return () => window.removeEventListener('resize', drawItemsInView);
  }, [drawItemsInView, itemWidth]);

  // When the row loses the items in view, it still draws its last one: an empty row has no height, and the browser would forget how far it is scrolled.
  const firstDrawn: number = Math.min(drawnItems.first, itemCount - 1);
  const indexes: number[] = [...Array(itemCount).keys()].slice(
    firstDrawn,
    drawnItems.last + 1,
  );

  return (
    <div className="virtual-row" ref={scroller} onScroll={drawItemsInView}>
      <div
        className="virtual-row-items"
        ref={row}
        style={
          {
            '--item-count': itemCount,
            '--item-width': itemWidth,
            '--first-item': firstDrawn,
          } as CSSProperties
        }
      >
        {indexes.map((index: number) => (
          <div key={index} className="virtual-row-item">
            {props.renderItem(index)}
          </div>
        ))}
        {props.overlay}
      </div>
    </div>
  );
}

export default VirtualRow;
