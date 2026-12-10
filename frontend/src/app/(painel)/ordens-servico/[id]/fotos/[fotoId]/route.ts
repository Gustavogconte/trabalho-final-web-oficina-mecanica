import { ApiError } from "@/lib/api-error"
import { buscarFotoDiagnostico } from "@/modules/ordens-servico/services/ordensServicoService"

type Contexto = { params: Promise<{ id: string; fotoId: string }> }

/**
 * Entrega a foto do diagnóstico ao navegador.
 * O token fica num cookie httpOnly, então o navegador não chama a API direto:
 * este Route Handler busca a foto com o token e repassa a imagem.
 * Quem não pode ver a OS recebe 404 da API, e aqui também.
 */
export async function GET(_request: Request, { params }: Contexto) {
  const { id, fotoId } = await params
  let foto: Response | null
  try {
    foto = await buscarFotoDiagnostico(Number(id), Number(fotoId))
  } catch (erro) {
    // sessão expirada (401), API fora do ar (503)...: repassa o status em vez de virar 500
    if (erro instanceof ApiError) return new Response(erro.message, { status: erro.status })
    throw erro
  }
  if (!foto) {
    return new Response("Foto não encontrada", { status: 404 })
  }
  return new Response(foto.body, {
    headers: {
      "Content-Type": foto.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
    },
  })
}
