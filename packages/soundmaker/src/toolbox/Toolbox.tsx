import {useWindowKeyDown} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {selectHeldTool} from './selectors.ts';
import ToolTile from './tool-tile/ToolTile.tsx';
import {Tool} from './tool.ts';
import {toolReleased} from './toolboxSlice.ts';
import './Toolbox.css';

const tools: Tool[] = Object.values(Tool);

function Toolbox() {
  const heldTool: Tool | null = useAppSelector(selectHeldTool);
  const dispatch: AppDispatch = useAppDispatch();

  useWindowKeyDown((event: KeyboardEvent): void => {
    if (heldTool !== null && event.key === 'Escape') {
      dispatch(toolReleased());
    }
  });

  return (
    <section className="toolbox" aria-label="Toolbox">
      <h2 className="panel-title">Toolbox</h2>
      {tools.map((tool: Tool) => (
        <ToolTile key={tool} tool={tool} />
      ))}
    </section>
  );
}

export default Toolbox;
