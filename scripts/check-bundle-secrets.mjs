// Qualquer pessoa pode abrir o pacote do app: nada de segredo pode ir dentro dele.
//   node scripts/check-bundle-secrets.mjs [pasta]   (padrão: dist)
// Client IDs do Google e a URL da API são públicos e não entram na lista.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PATTERNS = {
  "chave privada": /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  "client secret do Google": /GOCSPX-[0-9A-Za-z_-]{20,}/,
  "chave do Brevo": /x(?:keysib|smtpsib)-[A-Za-z0-9-]{20,}/,
  "token do GitHub": /gh[pousr]_[A-Za-z0-9]{30,}/,
  "URL com senha": /(?:postgres(?:ql)?|redis|amqp|mongodb(?:\+srv)?):\/\/[^\s:/@"']+:[^\s@"']{4,}@/,
  "connection string": /(?:Host|Server)=[^;"']+;[^"']{0,200}?(?:Password|Pwd)=[^;"']+/i,
  "token JWT": /eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/,
};

/** Nomes dos padrões encontrados no texto; nunca o valor. */
export const findSecrets = (text) => Object.keys(PATTERNS).filter((name) => PATTERNS[name].test(text));

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const dir = process.argv[2] ?? "dist";
  const problems = files(dir)
    .filter((file) => /\.(js|mjs|css|html|json|map|txt|xml)$/.test(file))
    .flatMap((file) => findSecrets(readFileSync(file, "utf8")).map((name) => `${file}: ${name}`));

  if (problems.length > 0) {
    console.error(`Possível segredo no pacote:\n${problems.join("\n")}`);
    process.exit(1);
  }
  console.log(`Nenhum segredo conhecido em ${dir}.`);
}
