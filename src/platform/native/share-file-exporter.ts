import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import type { FileExporter } from "@/platform/ports/file-exporter";

/**
 * Dentro do app não existe "download": o arquivo é gravado na pasta temporária e entregue ao menu
 * de compartilhamento do sistema, onde o usuário escolhe salvar, enviar ou abrir numa planilha.
 */
export class ShareFileExporter implements FileExporter {
  async save(filename: string, content: string): Promise<void> {
    const { uri } = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });

    try {
      await Share.share({ title: filename, files: [uri] });
    } catch (error) {
      // Fechar o menu sem escolher nada não é falha.
      if (!/cancel/i.test(error instanceof Error ? error.message : String(error))) throw error;
    }
  }
}
