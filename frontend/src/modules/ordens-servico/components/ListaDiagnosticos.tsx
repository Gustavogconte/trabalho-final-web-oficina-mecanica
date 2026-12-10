import Image from "next/image"
import { formatarDataHora } from "@/lib/formatadores"
import type { OrdemServico } from "@/lib/schemas/ordens-servico"

type ListaDiagnosticosProps = {
  ordemId: number
  diagnosticos: OrdemServico["diagnosticos"]
}

/**
 * Diagnósticos com as fotos: usada na OS e no orçamento (o cliente vê o que foi constatado antes de aprovar).
 * A imagem vem do Route Handler /ordens-servico/:id/fotos/:fotoId, que busca a foto na API com o token do cookie.
 */
export default function ListaDiagnosticos({ ordemId, diagnosticos }: ListaDiagnosticosProps) {
  if (!diagnosticos.length) {
    return <p className="text-sm text-zinc-600">Nenhum diagnóstico registrado.</p>
  }
  return <ul className="space-y-3">
    {diagnosticos.map((diagnostico) => <li key={diagnostico.id} className="rounded-xl bg-zinc-50 p-4">
      <p className="font-medium">{diagnostico.descricao}</p>
      <p className="mt-1 text-sm text-zinc-700">Serviços necessários: {diagnostico.servicosNecessarios}</p>
      {diagnostico.fotos.length > 0 && <ul className="mt-3 flex flex-wrap gap-2" aria-label="Fotos do diagnóstico">
        {diagnostico.fotos.map((foto, indice) => {
          const url = `/ordens-servico/${ordemId}/fotos/${foto.id}`
          return <li key={foto.id}>
            <a href={url} target="_blank" rel="noopener" className="block rounded-lg focus-visible:outline-2 focus-visible:outline-orange-600">
              <Image src={url} alt={`Foto ${indice + 1} do diagnóstico (abre em nova aba)`} width={112} height={112} unoptimized className="h-28 w-28 rounded-lg border border-zinc-200 bg-white object-cover transition-opacity hover:opacity-90" />
            </a>
          </li>
        })}
      </ul>}
      <p className="mt-2 text-xs text-zinc-500">{formatarDataHora(diagnostico.criadoEm)}</p>
    </li>)}
  </ul>
}
