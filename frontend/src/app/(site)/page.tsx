const perfis = [
  {
    titulo: "Cliente",
    descricao:
      "Cadastra os veículos, solicita agendamentos, aprova ou rejeita orçamentos e consulta o histórico de manutenções.",
  },
  {
    titulo: "Mecânico",
    descricao:
      "Registra diagnósticos e serviços necessários, monta o orçamento e atualiza o status da ordem de serviço.",
  },
  {
    titulo: "Administrador",
    descricao:
      "Acompanha e gerencia os agendamentos da oficina, confirmando ou cancelando cada solicitação.",
  },
]

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center px-4 py-16 sm:px-6 sm:py-24">
      <section className="w-full max-w-4xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
          Sistema de Gestão
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
          Oficina Mecânica
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-zinc-600 sm:text-lg dark:text-zinc-400">
          Veículos, agendamentos, ordens de serviço, orçamentos e histórico de
          manutenções em um só lugar, com transparência para o cliente e
          organização para a oficina.
        </p>
      </section>

      <section className="mt-12 grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
        {perfis.map((perfil) => (
          <article
            key={perfil.titulo}
            className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800"
          >
            <h2 className="text-lg font-semibold">{perfil.titulo}</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {perfil.descricao}
            </p>
          </article>
        ))}
      </section>
    </main>
  )
}
