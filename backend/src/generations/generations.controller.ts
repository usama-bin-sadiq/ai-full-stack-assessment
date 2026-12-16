import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Query,
  Param,
} from '@nestjs/common';
import { GenerationsService } from './generations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateLyricsDto } from './dto/create-lyrics.dto';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { ApiResponse } from '../common/interfaces/api-response.interface';

@Controller('generations')
export class GenerationsController {
  constructor(private generationsService: GenerationsService) {}

  @Post('lyrics')
  @UseGuards(JwtAuthGuard)
  async generateLyrics(@Request() req, @Body() dto: CreateLyricsDto) {
    return this.generationsService.generateLyrics(req.user.id, dto);
  }

  @Post('prompt')
  @UseGuards(JwtAuthGuard)
  async generatePrompt(@Request() req, @Body() dto: CreatePromptDto) {
    return this.generationsService.generatePrompt(req.user.id, dto);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  async history(
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('type') type?: 'lyrics' | 'prompt',
  ) {
    const parsedPage = page ? Math.max(1, parseInt(page, 10)) : 1;
    const parsedLimit = limit ? Math.min(100, Math.max(1, parseInt(limit, 10))) : 20;
    const parsedType = type === 'lyrics' || type === 'prompt' ? type : undefined;
    return this.generationsService.getHistory(req.user.id, parsedPage, parsedLimit, parsedType);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getById(@Request() req, @Param('id') id: string) {
    return this.generationsService.getById(req.user.id, id);
  }
}
