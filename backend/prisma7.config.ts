
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url: process.env["DATABASE_URL"],
  },

//Enables prisma's externally managed tables feature.
  experimental: {
    externalTables: true,
  },
//Tells prisma lowercase session table belongs to an external system
  tables: {
    external: ["public.session"],
  },
});
