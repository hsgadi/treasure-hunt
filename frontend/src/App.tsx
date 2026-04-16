import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import {
  clearSelection,
  fetchScores,
  resetGame,
  resumeGame,
  revealSelected,
  startGame,
  toggleCell,
} from './features/game/gameSlice';

const BOARD_SIZE = 5;

export default function App() {
  const dispatch = useAppDispatch();
  const { game, selected, scores, status, error } = useAppSelector((s) => s.game);
  const [name, setName] = useState('');

  useEffect(() => {
    dispatch(resumeGame());
  }, [dispatch]);

  useEffect(() => {
    if (game?.finished) dispatch(fetchScores());
  }, [game?.finished, dispatch]);

  if (!game) {
    return (
      <div>
        <h1>Treasure Hunter</h1>
        <p>Enter your name to start a game. Find 3 treasures in as few turns as possible.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) dispatch(startGame(name.trim()));
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoFocus
          />
          <button type="submit" disabled={status === 'loading' || !name.trim()}>
            Start
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </div>
    );
  }

  if (game.finished) {
    return (
      <div>
        <h1>You found all treasures!</h1>
        <p>
          {game.playerName} finished in <strong>{game.turns}</strong> turn
          {game.turns === 1 ? '' : 's'}.
        </p>
        <button onClick={() => dispatch(resetGame())}>Play again</button>
        <div className="scores">
          <h2>Top 10 scores</h2>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Turns</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{s.playerName}</td>
                  <td>{s.turns}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const cells: JSX.Element[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const revealed = game.revealed.find((x) => x.row === r && x.col === c);
      const isSelected = selected.some((s) => s.row === r && s.col === c);
      const classNames = ['cell'];
      if (revealed) classNames.push('revealed');
      if (revealed?.isTreasure) classNames.push('treasure');
      if (isSelected) classNames.push('selected');
      cells.push(
        <div
          key={`${r}-${c}`}
          className={classNames.join(' ')}
          onClick={() => !revealed && dispatch(toggleCell({ row: r, col: c }))}
          title={`(${r},${c})`}
        >
          {revealed ? (revealed.isTreasure ? 'T' : revealed.proximity) : isSelected ? '·' : ''}
        </div>,
      );
    }
  }

  return (
    <div>
      <h1>Treasure Hunter</h1>
      <div className="status">
        Player: <strong>{game.playerName}</strong> · Turn: <strong>{game.turns}</strong> ·
        Found: <strong>{game.treasuresFound}/{game.treasureCount}</strong>
      </div>
      <p>Select up to 3 cells, then press Reveal. Numbers show distance to nearest treasure.</p>
      <div className="board">{cells}</div>
      <div>
        <button
          onClick={() => dispatch(revealSelected())}
          disabled={selected.length === 0 || status === 'loading'}
        >
          Reveal ({selected.length})
        </button>{' '}
        <button onClick={() => dispatch(clearSelection())} disabled={selected.length === 0}>
          Clear selection
        </button>{' '}
        <button onClick={() => dispatch(resetGame())}>Abandon</button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
