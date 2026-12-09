/** Erro (anunciado pelo leitor de tela) ou dica abaixo de um campo. */
export default function MensagemCampo({
  idErro,
  idDica,
  erro,
  dica,
}: {
  idErro: string
  idDica: string
  erro?: string
  dica?: string
}) {
  if (erro) {
    return (
      <p id={idErro} role="alert" className="text-sm text-red-700">
        {erro}
      </p>
    )
  }
  if (dica) {
    return (
      <p id={idDica} className="text-xs text-zinc-600">
        {dica}
      </p>
    )
  }
  return null
}