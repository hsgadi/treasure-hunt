export const BOARD_SIZE = 5;
export const TREASURE_COUNT = 3;
export const MAX_REVEALS_PER_TURN = 3;

export type Position = { row: number; col: number };

export type RevealedCell = {
  row: number;
  col: number;
  isTreasure: boolean;
  proximity?: number; // Chebyshev distance to nearest treasure (undefined if treasure)
};

export type Game = {
  id: string;
  playerName: string;
  treasures: Position[]; // kept server-side only
  revealed: RevealedCell[];
  turns: number;
  treasuresFound: number;
  finished: boolean;
  createdAt: number;
};

export type Score = {
  playerName: string;
  turns: number;
  finishedAt: number;
};

export type PublicGame = Omit<Game, 'treasures'> & {
  boardSize: number;
  treasureCount: number;
};
