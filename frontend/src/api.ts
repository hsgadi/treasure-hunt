export type RevealedCell = {
  row: number;
  col: number;
  isTreasure: boolean;
  proximity?: number;
};

export type PublicGame = {
  id: string;
  playerName: string;
  revealed: RevealedCell[];
  turns: number;
  treasuresFound: number;
  finished: boolean;
  createdAt: number;
  boardSize: number;
  treasureCount: number;
};

export type Score = { playerName: string; turns: number; finishedAt: number };

const BASE = '/api';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status}: ${body}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  startGame: (playerName: string) =>
    fetch(`${BASE}/game/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName }),
    }).then((r) => handle<PublicGame>(r)),

  getGame: (id: string) =>
    fetch(`${BASE}/game/${id}`).then((r) => handle<PublicGame>(r)),

  reveal: (id: string, positions: { row: number; col: number }[]) =>
    fetch(`${BASE}/game/${id}/reveal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positions }),
    }).then((r) => handle<PublicGame>(r)),

  topScores: () => fetch(`${BASE}/scores`).then((r) => handle<Score[]>(r)),
};
