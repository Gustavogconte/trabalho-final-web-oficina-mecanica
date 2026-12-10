import { formatarDataHora } from "@/lib/formatadores"
import type { OrdemServico } from "@/lib/schemas/ordens-servico"
import GaleriaFotos from "./GaleriaFotos"

type ListaDiagnosticosProps = {
  ordemId: number
  diagnosticos: OrdemServico["diagnosticos"]
}

/**
 * Diagnósticos com as fotos: usada na OS e no orçamento (o cliente vê o que foi constatado antes de aprovar).
 * Clicar numa foto amplia na própria tela (GaleriaFotos). A imagem vem do Route Handler /ordens-servico/:id/fotos/:fotoId, que busca a foto na API com o token do cookie.
 */
export default function ListaDiagnosticos({ ordemId, diagnosticos }: ListaDiagnosticosProps) {
  if (!diagnosticos.length) {
    return <p className="text-sm text-zinc-600">Nenhum diagnóstico registrado.</p>
  }
  return <ul className="space-y-3">
    {diagnosticos.map((diagnostico) => <li key={diagnostico.id} className="rounded-xl bg-zinc-50 p-4">
      <p className="font-medium">{diagnostico.descricao}</p>
      <p className="mt-1 text-sm text-zinc-700">Serviços necessários: {diagnostico.servicosNecessarios}</p>
      {diagnostico.fotos.length > 0 && <GaleriaFotos urls={diagnostico.fotos.map((foto) => `/ordens-servico/${ordemId}/fotos/${foto.id}`)} />}
      <p className="mt-2 text-xs text-zinc-500">{formatarDataHora(diagnostico.criadoEm)}</p>
    </li>)}
  </ul>
}
