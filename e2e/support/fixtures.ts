// Fixtures: cada teste ganha a própria conta, já confirmada, e (em `signedIn`) a sessão aberta pela tela.
import { type BrowserContext, test as base } from "@playwright/test";
import { type Account, AccountApi, accountIdFromToken, createVerifiedAccount, signInByApi } from "./api";
import { signIn } from "./ui";

/**
 * O tour guiado abre na primeira visita e cobriria a tela. Marcá-lo como visto é o que o próprio
 * app grava quando o usuário o fecha. A chave deveria ser por conta ("product-tour-done:<id>"), mas
 * hoje o front não acha o id no token e usa a chave sem id (ver o teste "fixme" em auth.spec.ts);
 * as duas são gravadas para valer antes e depois da correção.
 */
export async function skipProductTour(context: BrowserContext, accountId: string): Promise<void> {
  await context.addInitScript((id) => {
    window.localStorage.setItem("product-tour-done", "true");
    window.localStorage.setItem(`product-tour-done:${id}`, "true");
  }, accountId);
}

type Fixtures = {
  /** Conta nova e confirmada, ainda sem sessão no navegador. */
  account: Account;
  /** Chamadas da API em nome de `account`, para montar dados do cenário. */
  api: AccountApi;
  /** Sessão aberta pela tela de login com `account`. */
  signedIn: void;
};

export const test = base.extend<Fixtures>({
  context: async ({ context }, use) => {
    // Busca de CEP: serviço externo, respondido aqui para o teste não depender da rede.
    await context.route("https://viacep.com.br/**", (route) =>
      route.fulfill({ json: { logradouro: "Avenida Paulista", localidade: "São Paulo", uf: "SP" } }),
    );
    await use(context);
  },

  account: async ({ request }, use, testInfo) => {
    await use(await createVerifiedAccount(request, testInfo.project.name));
  },

  api: async ({ request, account, context }, use) => {
    const token = await signInByApi(request, account);
    await skipProductTour(context, accountIdFromToken(token));
    await use(new AccountApi(request, token));
  },

  signedIn: async ({ page, account, api }, use) => {
    void api;
    await signIn(page, account);
    await use();
  },
});

export { expect } from "@playwright/test";
