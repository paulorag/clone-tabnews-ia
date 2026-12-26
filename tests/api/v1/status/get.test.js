import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  it("deve retornar 200 com data/hora atual e status do banco de dados", async () => {
    const beforeRequest = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const afterRequest = Date.now();

    expect(response.status).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.updated_at).toBeDefined();
    const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
    expect(responseBody.updated_at).toEqual(parsedUpdatedAt);

    const updatedAtMs = Date.parse(responseBody.updated_at);
    expect(updatedAtMs).toBeGreaterThanOrEqual(beforeRequest - 1000);
    expect(updatedAtMs).toBeLessThanOrEqual(afterRequest + 1000);

    expect(responseBody.dependencies.database.version).toEqual("19.0");
    expect(responseBody.dependencies.database.max_connections).toEqual(100);
    expect(responseBody.dependencies.database.opened_connections).toEqual(1);
  });

  it("teste proposital sem expect para validar ESLint do Vitest no CI", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
