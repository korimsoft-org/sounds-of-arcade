import {useEffect} from 'react';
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

  useEffect(() => {
    if (heldTool === null) {
      return;
    }

    function releaseOnEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        dispatch(toolReleased());
      }
    }

    window.addEventListener('keydown', releaseOnEscape);

    return () => window.removeEventListener('keydown', releaseOnEscape);
  }, [heldTool, dispatch]);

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
