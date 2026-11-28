/** Entrega um arquivo de texto ao usuário: download no navegador, compartilhamento no app. */
export interface FileExporter {
  save(filename: string, content: string, mimeType: string): Promise<void>;
}
