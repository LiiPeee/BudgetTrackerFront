import { findSecrets } from "../../scripts/check-bundle-secrets.mjs";

// Os exemplos são montados em partes para este arquivo não disparar varreduras de segredos.
const join = (...parts: string[]) => parts.join("");

describe("segredos no pacote", () => {
  it.each([
    ["chave privada", join("-----BEGIN ", "PRIVATE KEY-----")],
    ["client secret do Google", join("GOC", "SPX-", "a".repeat(28))],
    ["chave do Brevo", join("xkey", "sib-", "0".repeat(40))],
    ["URL com senha", join("postgres://", "user:", "hunter22", "@db.example.com/app")],
    ["connection string", join("Host=db;Username=u;", "Password=", "hunter22")],
    ["token JWT", join("eyJ", "a".repeat(20), ".eyJ", "b".repeat(20), ".", "c".repeat(20))],
  ])("reconhece %s", (name, value) => {
    expect(findSecrets(`const x = "${value}";`)).toContain(name);
  });

  it("não acusa o que é público", () => {
    const text = 'const api="https://budgettracker.example.com/api"; const id="123-abc.apps.googleusercontent.com"; const label="Senha";';
    expect(findSecrets(text)).toEqual([]);
  });
});
