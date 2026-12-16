import {
  Column,
  DataType,
  Default,
  PrimaryKey,
  Model,
} from 'sequelize-typescript';

export abstract class BaseEntity extends Model {
  @PrimaryKey
  @Default(() => require('crypto').randomUUID())
  @Column(DataType.UUID)
  declare id: string;

  @Default(() => new Date())
  @Column(DataType.DATE)
  declare createdAt: Date;

  @Default(() => new Date())
  @Column(DataType.DATE)
  declare updatedAt: Date;
}
