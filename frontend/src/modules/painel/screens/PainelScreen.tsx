import { exigirUsuario } from "@/lib/sessao"
import CartaoAtalho from "../components/CartaoAtalho"
import ResumoPendencias from "../components/ResumoPendencias"
import { apresentacaoDoPapel, atalhosDoPainel, ROTULOS_PAPEL } from "../services/painelService"

export default async function PainelScreen() {
  const usuario = await exigirUsuario()
  const atalhos = atalhosDoPainel(usuario.papel)
  const primeiroNome = usuario.nome.split(" ")[0]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
        {ROTULOS_PAPEL[usuario.papel]}
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
        Olá, {primeiroNome}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
        {apresentacaoDoPapel(usuario.papel)}
      </p>

      <ResumoPendencias papel={usuario.papel} />

      <section aria-labelledby="titulo-atalhos" className="mt-8">
        <h2 id="titulo-atalhos" className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Atalhos
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {atalhos.map((atalho) => (
            <li key={atalho.href}>
              <CartaoAtalho atalho={atalho} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
