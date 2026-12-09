import { OrdensServicoScreen } from "@/modules/ordens-servico"

export default async function OrdensServicoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <OrdensServicoScreen parametros={await searchParams} />
}
