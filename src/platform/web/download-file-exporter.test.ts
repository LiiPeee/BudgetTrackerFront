import { DownloadFileExporter } from "./download-file-exporter";

describe("DownloadFileExporter", () => {
  it("baixa um arquivo com o nome e o conteúdo pedidos", async () => {
    const created = vi.fn((_blob: Blob) => "blob:x");
    const revoked = vi.fn();
    Object.assign(URL, { createObjectURL: created, revokeObjectURL: revoked });
    let downloaded = "";
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloaded = this.download;
    });

    await new DownloadFileExporter().save("a.csv", "x;y", "text/csv");

    expect(downloaded).toBe("a.csv");
    expect(created.mock.calls[0][0].type).toBe("text/csv");
    expect(revoked).toHaveBeenCalledWith("blob:x");
    expect(document.querySelector("a")).toBeNull();
    click.mockRestore();
  });
});
