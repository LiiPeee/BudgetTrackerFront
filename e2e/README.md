# Testes ponta a ponta (Playwright)

Rodam a API real, com um PostgreSQL descartável, contra o front compilado, no tamanho de
computador e de celular. E-mail (Brevo), cotações (BrApi) e CDI (Bacen) são respondidos por
`fake-services.mjs`; os códigos enviados por e-mail são lidos dele.

## Rodar no computador

Precisa de Node 22, .NET 9, Docker e o repositório `BudgetTracker` ao lado deste.

```powershell
docker run -d --rm --name e2e-pg -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:55436:5432 postgres:18.7-alpine
```

```powershell
npx playwright install chromium
```

```powershell
npm run e2e
```

O Playwright sobe o servidor falso, aplica as migrações, inicia a API e o front. Para rodar só a
bateria de fumaça: `npm run e2e:smoke`. Ao terminar:

```powershell
docker rm -f e2e-pg
```

## Variáveis

| Variável | Padrão |
|---|---|
| `E2E_API_DIR` | `../BudgetTracker` |
| `E2E_DB` | `Host=localhost;Port=55436;Database=postgres;Username=postgres` (só aceita banco local) |
| `E2E_API_PORT`, `E2E_WEB_PORT`, `E2E_FAKE_PORT` | 5080, 4173, 4011 |
| `E2E_WORKERS` | 2 |

## Regras

- Cada teste cria a própria conta; nenhum depende de outro.
- Sem esperas por tempo fixo; seletores por papel e rótulo.
- Um teste que falha de vez em quando é corrigido, não repetido até passar.
