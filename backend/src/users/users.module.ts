import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserProvider, GenerationProvider } from '../database.providers';
import { User } from '../modules/users/domain/entities/user.entity';

@Module({
  providers: [UsersService, UserProvider],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
