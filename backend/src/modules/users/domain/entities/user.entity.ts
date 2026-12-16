import {
  Table,
  Column,
  Model,
  Unique,
  AllowNull,
  Default,
  DataType,
  HasMany,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../core/base.entity';
import { Generation } from '../../../generations/domain/entities/generation.entity';

@Table({ tableName: 'users', underscored: true })
export class User extends BaseEntity {
  @Unique
  @AllowNull(false)
  @Column(DataType.STRING)
  declare email: string;

  @AllowNull(false)
  @Column({ field: 'password_hash', type: DataType.STRING })
  declare passwordHash: string;

  @Default(50)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare credits: number;

  @HasMany(() => Generation, { foreignKey: 'userId' })
  declare generations?: Generation[];
}
