import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { GameService } from './game.service';
import { RevealDto, StartGameDto } from './game.dto';

@Controller()
export class GameController {
  constructor(private readonly games: GameService) {}

  @Post('game/start')
  start(@Body() dto: StartGameDto) {
    return this.games.startGame(dto.playerName);
  }

  @Get('game/:id')
  get(@Param('id') id: string) {
    return this.games.getGame(id);
  }

  @Post('game/:id/reveal')
  reveal(@Param('id') id: string, @Body() dto: RevealDto) {
    return this.games.revealPositions(id, dto.positions);
  }

  @Get('scores')
  scores(@Query('limit') limit?: string) {
    const n = limit ? Math.max(1, Math.min(100, Number(limit))) : 10;
    return this.games.topScores(n);
  }
}
