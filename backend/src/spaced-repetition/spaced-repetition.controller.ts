import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { SpacedRepetitionService } from './spaced-repetition.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { CreateProgressDto } from './dto/progress.dto';

@Controller('vocabulary/progress')
@UseGuards(OptionalJwtAuthGuard)
export class SpacedRepetitionController {
  constructor(private readonly spacedRepetitionService: SpacedRepetitionService) {}

  /**
   * Record learning progress for a vocabulary item
   * POST /vocabulary/progress
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async recordProgress(
    @CurrentUser() user: CurrentUserData,
    @Body() createProgressDto: CreateProgressDto
  ) {
    const result = await this.spacedRepetitionService.recordProgress(
      user.userId,
      createProgressDto.vocabularyId,
      createProgressDto.quality,
      !!user.isGuest
    );
    return result;
  }

  /**
   * Get due vocabularies for review
   * GET /vocabulary/progress/due?limit=20
   */
  @Get('due')
  @HttpCode(HttpStatus.OK)
  async getDueVocabularies(
    @CurrentUser() user: CurrentUserData,
    @Query('limit') limit?: string
  ) {
    const limitNum = limit ? parseInt(limit) : 20;
    const result = await this.spacedRepetitionService.getDueVocabularies(
      user.userId,
      limitNum,
      !!user.isGuest
    );
    return result;
  }

  /**
   * Get progress statistics
   * GET /vocabulary/progress/stats
   */
  @Get('stats')
  @HttpCode(HttpStatus.OK)
  async getProgressStats(@CurrentUser() user: CurrentUserData) {
    const result = await this.spacedRepetitionService.getProgressStats(user.userId, !!user.isGuest);
    return result;
  }

  /**
   * Get progress for a specific vocabulary
   * GET /vocabulary/progress/:vocabularyId
   */
  @Get(':vocabularyId')
  @HttpCode(HttpStatus.OK)
  async getVocabularyProgress(
    @CurrentUser() user: CurrentUserData,
    @Param('vocabularyId') vocabularyId: string
  ) {
    const result = await this.spacedRepetitionService.getVocabularyProgress(
      user.userId,
      vocabularyId,
      !!user.isGuest
    );
    if (!result) {
      return { progress: null };
    }
    return { progress: result };
  }
}
