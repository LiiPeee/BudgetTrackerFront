import { getCurrentAccountId } from "@/lib/session";
import { clearAuth, setSession } from "@/lib/token-store";

const jwt = (payload: object) => `x.${btoa(JSON.stringify(payload)).replace(/=+$/, "")}.y`;

describe("getCurrentAccountId", () => {
  afterEach(() => clearAuth());

  // É o nome que a API usa (ClaimTypes.NameIdentifier). Sem ele, as preferências "por conta"
  // eram gravadas numa chave comum a todas as contas.
  it("lê o id no claim que a API emite", () => {
    setSession({ accessToken: jwt({ "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier": "42" }) });

    expect(getCurrentAccountId()).toBe(42);
  });

  it("sem sessão não há conta", () => {
    expect(getCurrentAccountId()).toBeNull();
  });
});
