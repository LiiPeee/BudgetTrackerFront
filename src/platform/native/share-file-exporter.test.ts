import { Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { ShareFileExporter } from "./share-file-exporter";

vi.mock("@capacitor/filesystem", () => ({
  Directory: { Cache: "CACHE" },
  Encoding: { UTF8: "utf8" },
  Filesystem: { writeFile: vi.fn(async () => ({ uri: "file:///cache/a.csv" })) },
}));
vi.mock("@capacitor/share", () => ({ Share: { share: vi.fn(async () => ({})) } }));

describe("ShareFileExporter", () => {
  beforeEach(() => vi.clearAllMocks());

  it("grava na pasta temporária e compartilha o arquivo gravado", async () => {
    await new ShareFileExporter().save("a.csv", "x;y");

    expect(Filesystem.writeFile).toHaveBeenCalledWith({ path: "a.csv", data: "x;y", directory: "CACHE", encoding: "utf8" });
    expect(Share.share).toHaveBeenCalledWith({ title: "a.csv", files: ["file:///cache/a.csv"] });
  });

  it("fechar o menu de compartilhamento não é erro", async () => {
    vi.mocked(Share.share).mockRejectedValueOnce(new Error("Share canceled"));
    await expect(new ShareFileExporter().save("a.csv", "x")).resolves.toBeUndefined();
  });

  it("outras falhas chegam a quem chamou", async () => {
    vi.mocked(Share.share).mockRejectedValueOnce(new Error("no activity"));
    await expect(new ShareFileExporter().save("a.csv", "x")).rejects.toThrow("no activity");
  });
});
