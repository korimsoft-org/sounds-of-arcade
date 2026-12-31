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
  zoom?: number;
  renderItem: (index: number) => ReactNode;
  // Lies over the items and scrolls with them, such as a playhead.
  overlay?: ReactNode;
  // Gives the page the scrolling element, to scroll it itself.
  scroller: RefObject<HTMLDivElement | null>;
};

type ZoomedScroll = {
  scrollLeft: number;
  zoom: number;
};

const noItems: ItemRange = {first: 0, last: -1};

function VirtualRow(props: VirtualRowProps) {
  const {itemCount, itemWidth, zoom = 1, scroller}: VirtualRowProps = props;
  const row: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
  const [drawnItems, setDrawnItems] = useState<ItemRange>(noItems);

  const lastScroll = useRef<ZoomedScroll>({scrollLeft: 0, zoom});

  const drawItemsInView = useCallback((): void => {
    if (scroller.current === null || row.current === null) {
      return;
    }
    lastScroll.current.scrollLeft = scroller.current.scrollLeft;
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

  // Before the items are drawn. From the last scroll, as the browser has already scrolled a row that got narrower back to its end.
  useLayoutEffect(() => {
    const {scrollLeft, zoom: lastZoom}: ZoomedScroll = lastScroll.current;
    if (scroller.current !== null && zoom !== lastZoom) {
      scroller.current.scrollLeft = (scrollLeft * zoom) / lastZoom;
      lastScroll.current.zoom = zoom;
    }
  }, [zoom, scroller]);

  useLayoutEffect(() => {
    drawItemsInView();
    window.addEventListener('resize', drawItemsInView);
    return () => window.removeEventListener('resize', drawItemsInView);
  }, [drawItemsInView, itemWidth, zoom]);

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
