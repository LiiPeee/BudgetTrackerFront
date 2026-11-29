import { appLinkPath } from "./app-link";

const HOST = "app.example.test";
const ID = "q1w2e3r4t5y6u7i8o9p0-_AbCd";

// Um link vem de fora do app: qualquer página ou mensagem pode criar um.
describe("links que abrem o app", () => {
  it("aceita o link de confirmação de e-mail do nosso site", () => {
    expect(appLinkPath(`https://${HOST}/verify-email/${ID}`, HOST)).toBe(`/verify-email/${ID}`);
  });

  it.each([
    ["outro site", `https://golpe.example/verify-email/${ID}`],
    ["site parecido", `https://${HOST}.golpe.example/verify-email/${ID}`],
    ["usuário no endereço", `https://${HOST}@golpe.example/verify-email/${ID}`],
    ["sem criptografia", `http://${HOST}/verify-email/${ID}`],
    ["esquema próprio", `app://${HOST}/verify-email/${ID}`],
    ["outra tela", `https://${HOST}/account`],
    ["caminho que escapa", `https://${HOST}/verify-email/../account`],
    ["id com barra codificada", `https://${HOST}/verify-email/${ID}%2F..%2Faccount`],
    ["sem id", `https://${HOST}/verify-email/`],
    ["id curto demais", `https://${HOST}/verify-email/abc`],
    ["texto qualquer", "não é um link"],
  ])("recusa %s", (_caso, url) => {
    expect(appLinkPath(url, HOST)).toBeNull();
  });

  it("sem site configurado, nada é aceito", () => {
    expect(appLinkPath(`https://${HOST}/verify-email/${ID}`, undefined)).toBeNull();
  });

  it("ignora parâmetros e âncora", () => {
    expect(appLinkPath(`https://${HOST}/verify-email/${ID}?next=/account#x`, HOST)).toBe(`/verify-email/${ID}`);
  });
});
