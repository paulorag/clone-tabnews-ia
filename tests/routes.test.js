import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("Rotas da aplicação", () => {
  it('GET / deve retornar 200 e exibir "Em Construção"', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const visibleBody = (bodyMatch?.[1] ?? "").replace(
      /<script[\s\S]*?<\/script>/gi,
      "",
    );

    expect(response.status).toBe(200);
    expect(visibleBody).toMatch(/em construção/i);
  });

  it("GET em um endereço inexistente deve retornar 404", async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
