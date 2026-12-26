import {type SongState, initialSong} from '../song/songSlice.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {historyOf} from '../undo/undoable.ts';

export function aSongStore(changes: Partial<SongState>): AppStore {
  return createAppStore({song: historyOf({...initialSong, ...changes})});
}
