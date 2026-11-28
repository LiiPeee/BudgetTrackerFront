import { clearAuth, postVoid } from "@/lib/api";
import { confirmAccountDeletion, requestAccountDeletion } from "./account";

vi.mock("@/lib/api", () => ({
  postVoid: vi.fn(async () => undefined),
  clearAuth: vi.fn(),
}));

const mockedPost = vi.mocked(postVoid);
const mockedClear = vi.mocked(clearAuth);

describe("account service", () => {
  beforeEach(() => vi.clearAllMocks());

  it("pede o código na rota da conta", async () => {
    await requestAccountDeletion();
    expect(mockedPost).toHaveBeenCalledWith("/Account/RequestDeletion", undefined, expect.any(Object));
    expect(mockedClear).not.toHaveBeenCalled();
  });

  it("confirma com o código no corpo e limpa a sessão local", async () => {
    await confirmAccountDeletion("123456");
    expect(mockedPost).toHaveBeenCalledWith("/Account/ConfirmDeletion", { code: "123456" }, expect.any(Object));
    expect(mockedClear).toHaveBeenCalledTimes(1);
  });

  it("não limpa a sessão se a exclusão falhar", async () => {
    mockedPost.mockRejectedValueOnce(new Error("invalid or expired code"));
    await expect(confirmAccountDeletion("000000")).rejects.toThrow();
    expect(mockedClear).not.toHaveBeenCalled();
  });
});
