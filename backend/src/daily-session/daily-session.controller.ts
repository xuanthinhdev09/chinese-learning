import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { DailySessionService } from './daily-session.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { CompleteActivityDto, CompleteSessionDto, CompleteSessionResultDto, CurrentLessonDto, DailySessionResponseDto, DialogueReviewResultDto, LessonProgressDto, RecordDialogueReviewDto } from './dto/daily-session.dto';

@Controller('daily-session')
@UseGuards(OptionalJwtAuthGuard)
export class DailySessionController {
  constructor(private readonly dailySessionService: DailySessionService) {}

  /**
   * GET /daily-session — compose today's learning plan
   */
  @Get()
  async getDailySession(
    @CurrentUser() user: CurrentUserData,
    @Query('courseId') courseId?: string
  ): Promise<DailySessionResponseDto> {
    if (user.isGuest) {
      return this.dailySessionService.getGuestDailySession(user.guestId!, courseId || undefined);
    }
    return this.dailySessionService.getDailySession(user.userId, courseId || undefined);
  }

  /**
   * GET /daily-session/current-lesson — first uncompleted lesson of the
   * active course, lightweight (no conversation payloads)
   */
  @Get('current-lesson')
  async getCurrentLesson(
    @CurrentUser() user: CurrentUserData,
    @Query('courseId') courseId?: string
  ): Promise<CurrentLessonDto> {
    if (user.isGuest) {
      return this.dailySessionService.getGuestCurrentLesson(user.guestId!, courseId || undefined);
    }
    return this.dailySessionService.getCurrentLesson(user.userId);
  }

  /**
   * POST /daily-session/dialogue-review — record a dialogue shadowing review
   */
  @Post('dialogue-review')
  @HttpCode(HttpStatus.OK)
  async recordDialogueReview(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: RecordDialogueReviewDto
  ): Promise<DialogueReviewResultDto> {
    if (user.isGuest) {
      return this.dailySessionService.recordGuestDialogueReview(user.guestId!, dto);
    }
    return this.dailySessionService.recordDialogueReview(user.userId, dto);
  }

  /**
   * POST /daily-session/complete — mark the session's lesson completed
   */
  @Post('complete')
  @HttpCode(HttpStatus.OK)
  async completeSession(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CompleteSessionDto
  ): Promise<CompleteSessionResultDto> {
    if (user.isGuest) {
      return this.dailySessionService.completeGuestSession(user.guestId!, dto);
    }
    return this.dailySessionService.completeSession(user.userId, dto);
  }

  /**
   * POST /daily-session/activity-complete — mark one wizard activity complete
   */
  @Post('activity-complete')
  @HttpCode(HttpStatus.OK)
  async completeActivity(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CompleteActivityDto
  ): Promise<LessonProgressDto> {
    if (user.isGuest) {
      return this.dailySessionService.completeGuestActivity(user.guestId!, dto);
    }
    return this.dailySessionService.completeActivity(user.userId, dto);
  }

  /**
   * GET /daily-session/lesson-status?lessonId= — read 3 activity flags for a lesson
   */
  @Get('lesson-status')
  async getLessonStatus(
    @CurrentUser() user: CurrentUserData,
    @Query('lessonId') lessonId: string
  ): Promise<LessonProgressDto> {
    if (user.isGuest) {
      return this.dailySessionService.getGuestLessonStatus(user.guestId!, lessonId);
    }
    return this.dailySessionService.getLessonStatus(user.userId, lessonId);
  }
}
