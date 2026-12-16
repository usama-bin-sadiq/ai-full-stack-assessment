import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { GENERATION_REPOSITORY, USER_REPOSITORY } from '../database.providers';
import { UsersService } from '../users/users.service';
import { AiService } from '../ai/ai.service';
import { CreateLyricsDto } from './dto/create-lyrics.dto';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { Credits } from '../common/constants/credits.constant';
import { Messages } from '../common/constants/messages.constant';
import { GenerationType } from '../common/enums/generation-type.enum';

/**
 * Sanitizes user input to prevent stored XSS.
 * Escapes HTML characters in string fields.
 */
function sanitizeInputs(inputs: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(inputs)) {
    if (typeof value === 'string') {
      sanitized[key] = value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

@Injectable()
export class GenerationsService {
  constructor(
    @Inject(GENERATION_REPOSITORY)
    private generationModel: any,
    @Inject(USER_REPOSITORY)
    private userModel: any,
    private usersService: UsersService,
    private aiService: AiService,
  ) {}

  async generateLyrics(userId: string, dto: CreateLyricsDto) {
    const cost = Credits.COST_LYRICS;

    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException(Messages.AUTH_USER_NOT_FOUND);
    }
    if (user.credits < cost) {
      throw new BadRequestException(Messages.CREDITS_INSUFFICIENT);
    }

    user.credits -= cost;
    await user.save();

    try {
      const output = await this.aiService.generateLyrics(dto);
      await this.generationModel.create({
        userId,
        type: GenerationType.LYRICS,
        inputs: sanitizeInputs(dto as unknown as Record<string, unknown>),
        output,
      });
      return {
        message: Messages.GENERATION_LYRICS_SUCCESS,
        data: { output, creditsRemaining: user.credits },
      };
    } catch (error) {
      user.credits += cost;
      await user.save();
      throw new BadRequestException(Messages.GENERATION_FAILED);
    }
  }

  async generatePrompt(userId: string, dto: CreatePromptDto) {
    const cost = Credits.COST_PROMPT;

    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException(Messages.AUTH_USER_NOT_FOUND);
    }
    if (user.credits < cost) {
      throw new BadRequestException(Messages.CREDITS_INSUFFICIENT);
    }

    user.credits -= cost;
    await user.save();

    try {
      const output = await this.aiService.generateMusicPrompt(dto);
      await this.generationModel.create({
        userId,
        type: GenerationType.PROMPT,
        inputs: sanitizeInputs(dto as unknown as Record<string, unknown>),
        output,
      });
      return {
        message: Messages.GENERATION_PROMPT_SUCCESS,
        data: { output, creditsRemaining: user.credits },
      };
    } catch (error) {
      user.credits += cost;
      await user.save();
      throw new BadRequestException(Messages.GENERATION_FAILED);
    }
  }

  async getHistory(userId: string, page = 1, limit = 20, type?: 'lyrics' | 'prompt') {
    // Ownership verification: only return generations belonging to the authenticated user
    const offset = (page - 1) * limit;
    const where: any = { userId };
    if (type) where.type = type;
    const { count, rows } = await this.generationModel.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });
    return {
      message: Messages.GENERATION_HISTORY_FETCHED,
      data: {
        items: rows,
        meta: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      },
    };
  }

  async getById(userId: string, id: string) {
    const generation = await this.generationModel.findOne({ where: { id, userId } });
    if (!generation) {
      throw new NotFoundException('Generation not found');
    }
    return {
      message: Messages.GENERATION_HISTORY_FETCHED,
      data: generation,
    };
  }

  /**
   * Verifies that a generation belongs to the given user.
   * Used by endpoints that access individual generations.
   */
  async verifyOwnership(generationId: string, userId: string): Promise<boolean> {
    const generation = await this.generationModel.findByPk(generationId);
    if (!generation) {
      return false;
    }
    return generation.userId === userId;
  }
}
