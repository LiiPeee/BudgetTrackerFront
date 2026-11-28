// Preparação de dados pela API e leitura dos e-mails no servidor falso. O que o cenário testa
// passa pela tela; o que ele só precisa que exista é criado aqui, mais rápido e sem depender da UI.
import { type APIRequestContext, expect } from "@playwright/test";
import { API_URL, FAKE_URL } from "./env";

export const PASSWORD = "Senha-Forte-123!";

export type Account = { email: string; password: string; firstName: string; lastName: string };

export type SentEmail = { to: string; subject: string; html: string; code: string | null; link: string | null; verifyId: string | null; sentAt: string };

/** Conta nova a cada chamada: nenhum teste reaproveita dados de outro. */
export function newAccount(label: string): Account {
  const unique = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return { email: `${label}-${unique}@e2e.test`, password: PASSWORD, firstName: "Teste", lastName: label };
}

export async function readEmails(request: APIRequestContext, to: string): Promise<SentEmail[]> {
  const response = await request.get(`${FAKE_URL}/emails`, { params: { to } });
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as SentEmail[];
}

/** Espera chegar o e-mail de número `index` (0 = o primeiro) para o endereço. */
export async function waitForEmail(request: APIRequestContext, to: string, index = 0): Promise<SentEmail> {
  let emails: SentEmail[] = [];
  await expect
    .poll(async () => (emails = await readEmails(request, to)).length, { message: `e-mail ${index + 1} para ${to}`, timeout: 15_000 })
    .toBeGreaterThan(index);
  return emails[index];
}

async function ok(response: Awaited<ReturnType<APIRequestContext["post"]>>, what: string) {
  expect(response.ok(), `${what}: ${response.status()} ${await response.text()}`).toBeTruthy();
  return response;
}

export async function signUpByApi(request: APIRequestContext, account: Account): Promise<void> {
  await ok(await request.post(`${API_URL}/Auth/SignUp`, { data: account }), "SignUp");
}

/** Cadastra e confirma o e-mail com o código recebido, como um usuário faria. */
export async function createVerifiedAccount(request: APIRequestContext, label: string): Promise<Account> {
  const account = newAccount(label);
  await signUpByApi(request, account);
  const email = await waitForEmail(request, account.email);
  expect(email.code, "código no e-mail de confirmação").toMatch(/^\d{6}$/);
  await ok(await request.post(`${API_URL}/Auth/VerifyToken`, { data: { id: email.verifyId, token: email.code } }), "VerifyToken");
  return account;
}

export async function signInByApi(request: APIRequestContext, account: Account): Promise<string> {
  const response = await ok(await request.post(`${API_URL}/Auth/SignIn`, { data: { email: account.email, password: account.password } }), "SignIn");
  return ((await response.json()) as { accessToken: string }).accessToken;
}

const NAME_IDENTIFIER = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

/** O id da conta no token (a API emite a claim com o nome completo de NameIdentifier). */
export function accountIdFromToken(token: string): string {
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")) as Record<string, unknown>;
  return String(payload[NAME_IDENTIFIER] ?? payload.nameid ?? payload.sub);
}

export type TransactionData = {
  transactionName: string;
  amount: number;
  type: "Expense" | "Income";
  category: string;
  contactName: string;
  subCategory?: string;
  description?: string;
  paid?: boolean;
  numberOfInstallment?: number;
  dateOfInstallment?: number;
  firstInstallmentInCurrentMonth?: boolean;
};

/** Chamadas autenticadas de uma conta, para montar o cenário. */
export class AccountApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private post(path: string, data: unknown) {
    return this.request.post(`${API_URL}${path}`, { data, headers: { Authorization: `Bearer ${this.token}` } });
  }

  async createContact(name: string): Promise<void> {
    await ok(
      await this.post("/Contact/Create", {
        name,
        email: "contato@e2e.test",
        phone: "11999999999",
        document: "12345678900",
        typeContact: 1,
        street: "Rua A",
        city: "São Paulo",
        state: "SP",
        zipCode: "01000-000",
        country: "Brasil",
        isPrimary: true,
      }),
      "Contact/Create",
    );
  }

  async createBudget(data: { month: number; year: number; categoryName: string; limitAmount: number }): Promise<void> {
    await ok(await this.post("/BudgetLimit/Create", data), "BudgetLimit/Create");
  }

  async createTransaction(data: TransactionData): Promise<void> {
    await ok(
      await this.post("/Transaction/Create", {
        description: "",
        subCategory: "Geral",
        paid: false,
        recurrence: "NONE",
        ...data,
      }),
      "Transaction/Create",
    );
  }
}
