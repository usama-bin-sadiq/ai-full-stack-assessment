import {
  Table,
  Column,
  Model,
  ForeignKey,
  BelongsTo,
  AllowNull,
  DataType,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../core/base.entity';
import { User } from '../../../users/domain/entities/user.entity';

@Table({ tableName: 'generations', underscored: true })
export class Generation extends BaseEntity {
  @AllowNull(false)
  @ForeignKey(() => User)
  @Column({ field: 'user_id', type: DataType.UUID })
  declare userId: string;

  @AllowNull(false)
  @Column(DataType.ENUM('lyrics', 'prompt'))
  declare type: 'lyrics' | 'prompt';

  @AllowNull(false)
  @Column(DataType.JSONB)
  declare inputs: Record<string, unknown>;

  @AllowNull(false)
  @Column(DataType.TEXT)
  declare output: string;

  @BelongsTo(() => User)
  declare user?: User;
}
