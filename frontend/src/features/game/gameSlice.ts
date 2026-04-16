import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api, PublicGame, Score } from '../../api';

const STORAGE_KEY = 'treasure-hunter:game';

type Persisted = { id: string; playerName: string };

function loadPersisted(): Persisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Persisted) : null;
  } catch {
    return null;
  }
}

function savePersisted(p: Persisted | null) {
  if (p) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  else localStorage.removeItem(STORAGE_KEY);
}

export type GameState = {
  game: PublicGame | null;
  selected: { row: number; col: number }[];
  scores: Score[];
  status: 'idle' | 'loading' | 'error';
  error: string | null;
};

const initialState: GameState = {
  game: null,
  selected: [],
  scores: [],
  status: 'idle',
  error: null,
};

export const startGame = createAsyncThunk('game/start', async (playerName: string) => {
  const game = await api.startGame(playerName);
  savePersisted({ id: game.id, playerName: game.playerName });
  return game;
});

export const resumeGame = createAsyncThunk('game/resume', async (_: void, { rejectWithValue }) => {
  const p = loadPersisted();
  if (!p) return rejectWithValue('no-persisted');
  try {
    return await api.getGame(p.id);
  } catch (e) {
    savePersisted(null);
    return rejectWithValue((e as Error).message);
  }
});

export const revealSelected = createAsyncThunk(
  'game/reveal',
  async (_: void, { getState }) => {
    const state = getState() as { game: GameState };
    const id = state.game.game?.id;
    if (!id) throw new Error('no active game');
    const game = await api.reveal(id, state.game.selected);
    if (game.finished) savePersisted(null);
    return game;
  },
);

export const fetchScores = createAsyncThunk('game/scores', () => api.topScores());

const slice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    toggleCell(state, action: PayloadAction<{ row: number; col: number }>) {
      if (!state.game || state.game.finished) return;
      const { row, col } = action.payload;
      if (state.game.revealed.some((r) => r.row === row && r.col === col)) return;
      const idx = state.selected.findIndex((s) => s.row === row && s.col === col);
      if (idx >= 0) state.selected.splice(idx, 1);
      else if (state.selected.length < 3) state.selected.push({ row, col });
    },
    clearSelection(state) {
      state.selected = [];
    },
    resetGame(state) {
      savePersisted(null);
      state.game = null;
      state.selected = [];
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startGame.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(startGame.fulfilled, (s, a) => { s.status = 'idle'; s.game = a.payload; s.selected = []; })
      .addCase(startGame.rejected, (s, a) => { s.status = 'error'; s.error = a.error.message || 'error'; })
      .addCase(resumeGame.fulfilled, (s, a) => { s.game = a.payload; s.selected = []; })
      .addCase(revealSelected.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(revealSelected.fulfilled, (s, a) => {
        s.status = 'idle';
        s.game = a.payload;
        s.selected = [];
      })
      .addCase(revealSelected.rejected, (s, a) => { s.status = 'error'; s.error = a.error.message || 'error'; })
      .addCase(fetchScores.fulfilled, (s, a) => { s.scores = a.payload; });
  },
});

export const { toggleCell, clearSelection, resetGame } = slice.actions;
export default slice.reducer;
