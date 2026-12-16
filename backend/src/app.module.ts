import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { sequelize } from './database.providers';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { GenerationsModule } from './generations/generations.module';
import { AiModule } from './ai/ai.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    AuthModule,
    UsersModule,
    GenerationsModule,
    AiModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: 'SEQUELIZE', useFactory: async () => sequelize }],
})
export class AppModule {
  constructor() {
    void sequelize.sync();
  }
}
