// limites das fotos do diagnóstico: usados no FilesInterceptor e no service
export const MAXIMO_FOTOS = 3;
export const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024; // 2 MB

// o que o multer entrega de cada arquivo (memória, sem gravar em disco)
export type ArquivoEnviado = {
  buffer: Buffer;
  size: number;
};

/**
 * Descobre o tipo da imagem pelos primeiros bytes (assinatura do formato).
 * Não confia no mimetype enviado pelo navegador, que qualquer um pode trocar.
 */
export function tipoDaImagem(dados: Buffer): string | null {
  if (
    dados.length >= 3 &&
    dados[0] === 0xff &&
    dados[1] === 0xd8 &&
    dados[2] === 0xff
  ) {
    return 'image/jpeg';
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (dados.length >= 8 && png.every((byte, i) => dados[i] === byte)) {
    return 'image/png';
  }
  if (
    dados.length >= 12 &&
    dados.toString('ascii', 0, 4) === 'RIFF' &&
    dados.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}
