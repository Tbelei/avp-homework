import { AutoIncrement, Column, DataType, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({
  tableName: "customers",
  underscored: true,
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
})
export class Customer extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.BIGINT)
  declare id: bigint;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare firstName: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare lastName: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare email: string;
}
