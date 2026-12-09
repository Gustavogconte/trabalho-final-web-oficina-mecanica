import { ListaOrcamentosScreen } from "@/modules/orcamentos"

export default async function OrcamentosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListaOrcamentosScreen parametros={await searchParams} />
}
