// Sobe a API para os testes e2e: compila, aplica as migrações e roda a WebApi.
// Todos os valores são de teste; terceiros apontam para o servidor falso (fake-services.mjs).
//
//   E2E_API_DIR    checkout do repositório BudgetTracker (padrão: ../BudgetTracker)
//   E2E_DB         connection string do PostgreSQL descartável
//                  (padrão: Host=localhost;Port=55436;Database=postgres;Username=postgres)
//   E2E_API_PORT   porta da API (padrão 5080)
//   E2E_WEB_PORT   porta do front, liberada no CORS (padrão 4173)
//   E2E_FAKE_PORT  porta do servidor falso (padrão 4011)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const apiDir = path.resolve(here, "..", process.env.E2E_API_DIR ?? "../BudgetTracker");
const database = process.env.E2E_DB ?? "Host=localhost;Port=55436;Database=postgres;Username=postgres";
const apiPort = process.env.E2E_API_PORT ?? "5080";
const webPort = process.env.E2E_WEB_PORT ?? "4173";
const fakeUrl = `http://localhost:${process.env.E2E_FAKE_PORT ?? "4011"}`;

const host = /(?:^|;)\s*Host\s*=\s*([^;]+)/i.exec(database)?.[1]?.trim().toLowerCase();
if (!["localhost", "127.0.0.1", "::1"].includes(host ?? "")) {
  console.error(`E2E_DB must point to a local throwaway database, got host "${host}".`);
  process.exit(2);
}

const webApi = path.join(apiDir, "src", "BudgetTracker.WebApi");
const migrations = path.join(apiDir, "src", "BudgetTracker.Migrations");
if (!existsSync(webApi)) {
  console.error(`BudgetTracker API not found at ${apiDir}. Set E2E_API_DIR.`);
  process.exit(2);
}

const env = {
  ...process.env,
  ASPNETCORE_ENVIRONMENT: "E2E",
  ASPNETCORE_URLS: `http://localhost:${apiPort}`,
  ConnectionStrings__BudgetTracker: database,
  // HS512: a chave precisa de 64 bytes ou mais (a API só confere 32 ao subir).
  Jwt__Token: "e2e-signing-key-for-local-tests-only-not-a-secret-0123456789abcdef",
  Jwt__Issuer: "budgettracker-e2e",
  Jwt__Audience: "budgettracker-e2e",
  Jwt__TokenExpirationMinutes: "30",
  Jwt__RefreshTokenExpirationMinutes: "120",
  Base64EncryptionKey: Buffer.alloc(32, 7).toString("base64"),
  Base64EncryptionIV: Buffer.alloc(16, 3).toString("base64"),
  FrontEndUrl: `http://localhost:${webPort}`,
  EmailSender__From: "no-reply@e2e.test",
  Brevo__Url: `${fakeUrl}/v3/smtp/email`,
  Brevo__ApiKey: "e2e",
  BrApi__Url: `${fakeUrl}/brapi/`,
  BrApi__Key: "e2e",
  Bacen__Url: `${fakeUrl}/bacen`,
  // Os testes criam muitas contas seguidas pelo mesmo IP.
  RateLimit__GeneralPerMinute: "100000",
  RateLimit__AuthPer10Seconds: "100000",
  Google__ClientId: "",
  Google__ClientSecret: "",
};

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("dotnet", args, { cwd: here, env, stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`dotnet ${args[0]} exited with ${code}`))));
    child.on("error", reject);
  });
}

const output = path.join(here, ".api-build");
const buildFlags = ["-c", "Release", "-p:UseSharedCompilation=false", "-nologo", "-v", "q"];
await run(["build", migrations, ...buildFlags, "-o", path.join(output, "migrations")]);
await run(["build", webApi, ...buildFlags, "-o", path.join(output, "webapi")]);

// As DLLs rodam com o diretório de trabalho em e2e/: `dotnet run` usaria a pasta do projeto, e um
// appsettings.json ou .env que esteja lá (de outro ambiente) seria lido pela API.
await run([path.join(output, "migrations", "BudgetTracker.Migrations.dll")]);

const api = spawn("dotnet", [path.join(output, "webapi", "BudgetTracker.WebApi.dll")], { cwd: here, env, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => api.kill(signal));
api.on("exit", (code) => process.exit(code ?? 0));
