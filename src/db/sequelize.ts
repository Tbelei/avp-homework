import "reflect-metadata";
import { Sequelize } from "sequelize-typescript";
import { Customer } from "../models/customer.model";

/** Defaults match Docker Compose Postgres; override with POSTGRES_* when needed. */
export const sequelize = new Sequelize({
  dialect: "postgres",
  host: process.env.POSTGRES_HOST ?? "127.0.0.1",
  port: parseInt(process.env.POSTGRES_PORT ?? "5432", 10),
  username: process.env.POSTGRES_USER ?? "postgres",
  password: process.env.POSTGRES_PASSWORD ?? "postgres",
  database: process.env.POSTGRES_DB ?? "onboarding",
  models: [Customer],
  logging: false,
});
