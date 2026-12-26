import { Suspense } from "react";
import ConfettiCelebration from "./confetti";

const TABNEWS_URL = "https://www.tabnews.com.br";
const REVALIDATE_SECONDS = 60;
const FETCH_TIMEOUT_MS = 3000;

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?page=1&per_page=1&strategy=new`,
      {
        // Reaproveita o resultado por alguns segundos em vez de bater na API
        // do TabNews a cada requisição.
        next: { revalidate: REVALIDATE_SECONDS },
        // Evita que uma API lenta segure a renderização indefinidamente.
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );

    if (!response.ok) return null;

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function TotalContents() {
  const totalContents = await getTotalContents();

  if (totalContents === null) {
    return "Não foi possível obter o total de conteúdos publicados no momento.";
  }

  return (
    <>
      Total de conteúdos publicados no TabNews:{" "}
      <strong>{totalContents.toLocaleString("pt-BR")}</strong>
    </>
  );
}

export default function Home() {
  return (
    <main
      style={{
        maxWidth: "720px",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <ConfettiCelebration />

      <h1 style={{ fontSize: "2.5rem", marginBottom: "1.5rem" }}>
        🚧 Página quebrada de propósito 🚧
      </h1>

      <p style={{ fontSize: "1.25rem", lineHeight: 1.6 }}>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteudos
        com valor concreto
      </p>

      <p style={{ fontSize: "1.1rem", marginTop: "2rem" }}>
        {/* Só o contador espera pela API; o resto da página é enviado na hora. */}
        <Suspense fallback="Carregando total de conteúdos publicados...">
          <TotalContents />
        </Suspense>
      </p>

      <p style={{ marginTop: "1.5rem" }}>
        <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
          Acesse o TabNews oficial
        </a>
      </p>
    </main>
  );
}
