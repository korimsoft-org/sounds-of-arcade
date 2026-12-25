import {useEffect, useState} from 'react';
import {type OpenFiles, useOpenFiles} from '../useOpenFiles.ts';
import './FileDropArea.css';

function holdsFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes('Files') ?? false;
}

function FileDropArea() {
  const [isFileOverPage, setIsFileOverPage] = useState<boolean>(false);
  const openFiles: OpenFiles = useOpenFiles();

  useEffect(() => {
    // Without preventDefault the browser refuses the drop, or leaves the page to show the file.
    function dragOver(event: DragEvent): void {
      if (holdsFiles(event)) {
        event.preventDefault();
        setIsFileOverPage(true);
      }
    }

    // Moving between two elements of the page is a dragleave too: only one that leaves the window has no related target.
    function dragLeave(event: DragEvent): void {
      if (event.relatedTarget === null) {
        setIsFileOverPage(false);
      }
    }

    function drop(event: DragEvent): void {
      setIsFileOverPage(false);
      if (holdsFiles(event)) {
        event.preventDefault();
        void openFiles(Array.from(event.dataTransfer?.files ?? []));
      }
    }

    window.addEventListener('dragover', dragOver);
    window.addEventListener('dragleave', dragLeave);
    window.addEventListener('drop', drop);

    return () => {
      window.removeEventListener('dragover', dragOver);
      window.removeEventListener('dragleave', dragLeave);
      window.removeEventListener('drop', drop);
    };
  }, [openFiles]);

  return isFileOverPage ? <div className="file-drop-area" /> : null;
}

export default FileDropArea;
