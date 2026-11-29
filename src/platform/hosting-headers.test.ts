import html from "../../index.html?raw";
import hosting from "../../vercel.json";

const headers = new Map(
  ((hosting as { headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }> }).headers ?? [])
    .filter((rule) => rule.source === "/(.*)")
    .flatMap((rule) => rule.headers)
    .map((header) => [header.key, header.value]),
);

// Embutido em outra página, o site pode ser coberto por botões falsos (clickjacking).
describe("o site não pode ser embutido em outra página", () => {
  it("o servidor diz isso em todas as páginas", () => {
    expect(headers.get("Content-Security-Policy")).toBe("frame-ancestors 'none'");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
  });

  it("a página não repete a regra onde o navegador a ignora", () => {
    expect(html).not.toContain("frame-ancestors");
  });

  it("qualquer endereço continua abrindo o app", () => {
    expect(hosting.rewrites).toEqual([{ source: "/(.*)", destination: "/index.html" }]);
  });
});
