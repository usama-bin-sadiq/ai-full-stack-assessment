import { Sequelize } from 'sequelize-typescript';
import * as pg from 'pg';
import { User } from './modules/users/domain/entities/user.entity';
import { Generation } from './modules/generations/domain/entities/generation.entity';

export const USER_REPOSITORY = 'USER_REPOSITORY';
export const GENERATION_REPOSITORY = 'GENERATION_REPOSITORY';

const dbUrl =
  process.env.DATABASE_URL ||
  'postgres://postgres:postgres@localhost:5432/songwriting_studio';

export const sequelize = new Sequelize(dbUrl, {
  dialect: 'postgres',
  dialectModule: pg,
  dialectOptions:
    process.env.NODE_ENV === 'production'
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : undefined,
  logging: false,
  models: [User, Generation],
  pool: {
    max: 10,
    min: 2,
    acquire: 30000,
    idle: 10000,
  },
});


export const SequelizeProvider = {
  provide: 'SEQUELIZE',
  useFactory: async () => {
    await sequelize.sync();
    return sequelize;
  },
};

export const UserProvider = {
  provide: USER_REPOSITORY,
  useValue: User as typeof User,
};

export const GenerationProvider = {
  provide: GENERATION_REPOSITORY,
  useValue: Generation as typeof Generation,
};
