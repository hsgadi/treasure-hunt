import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  BOARD_SIZE,
  Game,
  MAX_REVEALS_PER_TURN,
  Position,
  PublicGame,
  RevealedCell,
  Score,
  TREASURE_COUNT,
} from './game.types';

@Injectable()
export class GameService {
  private games = new Map<string, Game>();
  // Allow the same player-name to resume an in-progress game after browser restart.
  private gameByPlayer = new Map<string, string>();
  private scores: Score[] = [];

  startGame(playerName: string): PublicGame {
    const name = (playerName || '').trim();
    if (!name) throw new BadRequestException('playerName is required');

    // Resume any in-progress game for the same player name.
    const existingId = this.gameByPlayer.get(name.toLowerCase());
    if (existingId) {
      const existing = this.games.get(existingId);
      if (existing && !existing.finished) return this.toPublic(existing);
    }

    const game: Game = {
      id: randomUUID(),
      playerName: name,
      treasures: this.generateTreasures(),
      revealed: [],
      turns: 0,
      treasuresFound: 0,
      finished: false,
      createdAt: Date.now(),
    };
    this.games.set(game.id, game);
    this.gameByPlayer.set(name.toLowerCase(), game.id);
    return this.toPublic(game);
  }

  getGame(id: string): PublicGame {
    const game = this.games.get(id);
    if (!game) throw new NotFoundException('Game not found');
    return this.toPublic(game);
  }

  revealPositions(id: string, positions: Position[]): PublicGame {
    const game = this.games.get(id);
    if (!game) throw new NotFoundException('Game not found');
    if (game.finished) throw new BadRequestException('Game already finished');

    if (!Array.isArray(positions) || positions.length === 0) {
      throw new BadRequestException('positions must contain at least 1 entry');
    }
    if (positions.length > MAX_REVEALS_PER_TURN) {
      throw new BadRequestException(`At most ${MAX_REVEALS_PER_TURN} reveals per turn`);
    }

    // Deduplicate and validate.
    const seen = new Set<string>();
    const unique: Position[] = [];
    for (const p of positions) {
      if (
        !Number.isInteger(p.row) ||
        !Number.isInteger(p.col) ||
        p.row < 0 ||
        p.col < 0 ||
        p.row >= BOARD_SIZE ||
        p.col >= BOARD_SIZE
      ) {
        throw new BadRequestException(`Invalid position ${JSON.stringify(p)}`);
      }
      const key = `${p.row},${p.col}`;
      if (seen.has(key)) continue;
      // Already revealed cells are ignored (not charged as new picks).
      if (game.revealed.some((r) => r.row === p.row && r.col === p.col)) continue;
      seen.add(key);
      unique.push(p);
    }

    if (unique.length === 0) {
      throw new BadRequestException('All requested positions were already revealed');
    }

    game.turns += 1;

    for (const p of unique) {
      const isTreasure = game.treasures.some((t) => t.row === p.row && t.col === p.col);
      const cell: RevealedCell = { row: p.row, col: p.col, isTreasure };
      if (isTreasure) {
        game.treasuresFound += 1;
      } else {
        cell.proximity = this.chebyshevToNearestTreasure(p, game.treasures);
      }
      game.revealed.push(cell);
    }

    if (game.treasuresFound >= TREASURE_COUNT) {
      game.finished = true;
      this.scores.push({
        playerName: game.playerName,
        turns: game.turns,
        finishedAt: Date.now(),
      });
      this.gameByPlayer.delete(game.playerName.toLowerCase());
    }

    return this.toPublic(game);
  }

  topScores(limit = 10): Score[] {
    return [...this.scores]
      .sort((a, b) => a.turns - b.turns || a.finishedAt - b.finishedAt)
      .slice(0, limit);
  }

  // --- helpers ---

  private toPublic(game: Game): PublicGame {
    const { treasures, ...rest } = game;
    return { ...rest, boardSize: BOARD_SIZE, treasureCount: TREASURE_COUNT };
  }

  private generateTreasures(): Position[] {
    const all: Position[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) all.push({ row: r, col: c });
    }
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all.slice(0, TREASURE_COUNT);
  }

  private chebyshevToNearestTreasure(p: Position, treasures: Position[]): number {
    let min = Number.POSITIVE_INFINITY;
    for (const t of treasures) {
      const d = Math.max(Math.abs(p.row - t.row), Math.abs(p.col - t.col));
      if (d < min) min = d;
    }
    return min;
  }
}
