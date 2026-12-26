import { describe, expect, it } from "vitest";
import database from "../../infra/database.js";

describe("database.getClientConfig", () => {
  it("prefere DATABASE_URL em vez das credenciais separadas e habilita SSL em produção para hosts remotos", () => {
    const config = database.getClientConfig({
      DATABASE_URL:
        "postgresql://user:pass@ep-demo.us-east-2.aws.neon.tech/neondb?sslmode=require",
      POSTGRES_HOST: "localhost",
      POSTGRES_PORT: "5432",
      POSTGRES_USER: "local_user",
      POSTGRES_DB: "local_db",
      POSTGRES_PASSWORD: "local_password",
      NODE_ENV: "production",
    });

    expect(config).toEqual({
      connectionString:
        "postgresql://user:pass@ep-demo.us-east-2.aws.neon.tech/neondb?sslmode=require",
      ssl: true,
    });
  });

  it("desabilita SSL para DATABASE_URL apontando para localhost mesmo em produção", () => {
    const config = database.getClientConfig({
      DATABASE_URL:
        "postgresql://local_user:local_password@localhost:5432/local_db",
      NODE_ENV: "production",
    });

    expect(config).toEqual({
      connectionString:
        "postgresql://local_user:local_password@localhost:5432/local_db",
      ssl: false,
    });
  });

  it("usa credenciais separadas quando DATABASE_URL não existe", () => {
    const config = database.getClientConfig({
      POSTGRES_HOST: "localhost",
      POSTGRES_PORT: "5432",
      POSTGRES_USER: "local_user",
      POSTGRES_DB: "local_db",
      POSTGRES_PASSWORD: "local_password",
      NODE_ENV: "development",
    });

    expect(config).toEqual({
      host: "localhost",
      port: 5432,
      user: "local_user",
      database: "local_db",
      password: "local_password",
      ssl: false,
    });
  });

  it("respeita POSTGRES_CA e POSTGRES_SSL quando definidos", () => {
    expect(
      database.getClientConfig({
        DATABASE_URL: "postgresql://user:pass@db.example.com/app",
        POSTGRES_CA: "-----BEGIN CERTIFICATE-----",
        NODE_ENV: "development",
      }),
    ).toEqual({
      connectionString: "postgresql://user:pass@db.example.com/app",
      ssl: { ca: "-----BEGIN CERTIFICATE-----" },
    });

    expect(
      database.getClientConfig({
        DATABASE_URL: "postgresql://user:pass@localhost:5432/app",
        POSTGRES_SSL: "true",
        NODE_ENV: "development",
      }),
    ).toEqual({
      connectionString: "postgresql://user:pass@localhost:5432/app",
      ssl: true,
    });

    expect(
      database.getClientConfig({
        DATABASE_URL: "postgresql://user:pass@db.example.com/app",
        POSTGRES_SSL: "false",
        NODE_ENV: "production",
      }),
    ).toEqual({
      connectionString: "postgresql://user:pass@db.example.com/app",
      ssl: false,
    });
  });
});
