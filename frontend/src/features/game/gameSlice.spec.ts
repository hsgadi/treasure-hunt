import { describe, it, expect } from 'vitest';
import reducer, { toggleCell, clearSelection } from './gameSlice';
import type { PublicGame } from '../../api';

const baseGame: PublicGame = {
  id: 'g1',
  playerName: 'tester',
  revealed: [],
  turns: 0,
  treasuresFound: 0,
  finished: false,
  createdAt: 0,
  boardSize: 5,
  treasureCount: 3,
};

describe('gameSlice', () => {
  it('toggles cell selection up to 3', () => {
    let state = reducer(undefined, { type: '@@INIT' });
    state = { ...state, game: baseGame };
    state = reducer(state, toggleCell({ row: 0, col: 0 }));
    state = reducer(state, toggleCell({ row: 0, col: 1 }));
    state = reducer(state, toggleCell({ row: 0, col: 2 }));
    state = reducer(state, toggleCell({ row: 0, col: 3 })); // ignored (cap)
    expect(state.selected).toHaveLength(3);

    state = reducer(state, toggleCell({ row: 0, col: 0 })); // deselect
    expect(state.selected).toHaveLength(2);

    state = reducer(state, clearSelection());
    expect(state.selected).toHaveLength(0);
  });

  it('ignores toggles on already-revealed cells', () => {
    let state = reducer(undefined, { type: '@@INIT' });
    state = {
      ...state,
      game: { ...baseGame, revealed: [{ row: 2, col: 2, isTreasure: false, proximity: 1 }] },
    };
    state = reducer(state, toggleCell({ row: 2, col: 2 }));
    expect(state.selected).toHaveLength(0);
  });
});
