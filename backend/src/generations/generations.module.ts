import { Module } from '@nestjs/common';
import { GenerationProvider, UserProvider } from '../database.providers';
import { Generation } from '../modules/generations/domain/entities/generation.entity';
import { User } from '../modules/users/domain/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AiModule } from '../ai/ai.module';
import { GenerationsService } from './generations.service';
import { GenerationsController } from './generations.controller';

@Module({
  imports: [AiModule],
  providers: [GenerationsService, GenerationProvider, UserProvider, UsersService],
  controllers: [GenerationsController],
  exports: [GenerationsService],
})
export class GenerationsModule {}
