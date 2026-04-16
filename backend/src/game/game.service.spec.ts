import { GameService } from './game.service';

describe('GameService', () => {
  let service: GameService;

  beforeEach(() => {
    service = new GameService();
  });

  it('starts a game and hides treasure positions', () => {
    const game = service.startGame('alice');
    expect(game.id).toBeDefined();
    expect((game as any).treasures).toBeUndefined();
    expect(game.boardSize).toBe(5);
    expect(game.treasureCount).toBe(3);
  });

  it('resumes an in-progress game for the same player', () => {
    const a = service.startGame('bob');
    const b = service.startGame('bob');
    expect(a.id).toBe(b.id);
  });

  it('rejects more than 3 reveals per turn', () => {
    const game = service.startGame('carol');
    expect(() =>
      service.revealPositions(game.id, [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 0, col: 2 },
        { row: 0, col: 3 },
      ]),
    ).toThrow();
  });

  it('records a score when all 3 treasures are found', () => {
    const game = service.startGame('dave');
    // Cheat by reading internal treasures for deterministic test.
    const treasures = (service as any).games.get(game.id).treasures;
    const updated = service.revealPositions(game.id, treasures);
    expect(updated.finished).toBe(true);
    expect(updated.treasuresFound).toBe(3);
    expect(updated.turns).toBe(1);
    const top = service.topScores();
    expect(top[0].playerName).toBe('dave');
    expect(top[0].turns).toBe(1);
  });

  it('returns proximity (Chebyshev) for non-treasure reveals', () => {
    const game = service.startGame('erin');
    const g = (service as any).games.get(game.id);
    g.treasures = [{ row: 0, col: 0 }, { row: 4, col: 4 }, { row: 2, col: 2 }];
    const updated = service.revealPositions(game.id, [{ row: 0, col: 3 }]);
    const cell = updated.revealed[0];
    expect(cell.isTreasure).toBe(false);
    // nearest treasure to (0,3): (2,2) → Chebyshev = 2
    expect(cell.proximity).toBe(2);
  });
});
