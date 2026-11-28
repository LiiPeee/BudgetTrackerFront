import { platform, setPlatformAdapters } from "@/platform";
import { getAppConfig } from "@/services/app-config";
import { render, screen, waitFor } from "@testing-library/react";
import { UpdateGate } from "./UpdateGate";

vi.mock("@/services/app-config", () => ({ getAppConfig: vi.fn() }));

const webAppInfo = platform.appInfo;
const mockedConfig = vi.mocked(getAppConfig);

function renderWithInstalled(version: string | null) {
  setPlatformAdapters({ appInfo: { version: async () => version } });
  render(
    <UpdateGate>
      <p>conteúdo do app</p>
    </UpdateGate>,
  );
}

describe("aviso de atualização", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => setPlatformAdapters({ appInfo: webAppInfo }));

  it("versão abaixo da mínima pede atualização", async () => {
    mockedConfig.mockResolvedValue({ minimumAppVersion: "2.0.0" });
    renderWithInstalled("1.0");

    expect(await screen.findByRole("heading", { name: "Atualize o app" })).toBeInTheDocument();
    expect(screen.queryByText("conteúdo do app")).not.toBeInTheDocument();
  });

  it("versão em dia segue normal", async () => {
    mockedConfig.mockResolvedValue({ minimumAppVersion: "1.0.0" });
    renderWithInstalled("1.0");

    await waitFor(() => expect(mockedConfig).toHaveBeenCalled());
    expect(screen.getByText("conteúdo do app")).toBeInTheDocument();
  });

  it("falha na consulta não bloqueia o app", async () => {
    mockedConfig.mockRejectedValue(new Error("offline"));
    renderWithInstalled("1.0");

    await waitFor(() => expect(mockedConfig).toHaveBeenCalled());
    expect(screen.getByText("conteúdo do app")).toBeInTheDocument();
  });

  it("na web nem consulta a API", async () => {
    renderWithInstalled(null);

    await Promise.resolve();
    expect(mockedConfig).not.toHaveBeenCalled();
    expect(screen.getByText("conteúdo do app")).toBeInTheDocument();
  });
});
