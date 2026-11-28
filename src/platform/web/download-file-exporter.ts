import type { FileExporter } from "@/platform/ports/file-exporter";

export class DownloadFileExporter implements FileExporter {
  async save(filename: string, content: string, mimeType: string): Promise<void> {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
