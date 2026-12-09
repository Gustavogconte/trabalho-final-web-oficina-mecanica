import { classeCampo, idsDescricao } from "../services/estilos"
import { SelecaoProps } from "../types/comum"
import MensagemCampo from "./MensagemCampo"

export default function Selecao({
  id,
  rotulo,
  opcoes,
  opcaoVazia,
  erro,
  dica,
  className = "",
  ...props
}: SelecaoProps) {
  const { idErro, idDica, descricao } = idsDescricao(id, erro, dica)

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-zinc-800">
        {rotulo}
      </label>
      <select
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao}
        className={`${classeCampo(erro)} ${className}`}
        {...props}
      >
        {opcaoVazia ? <option value="">{opcaoVazia}</option> : null}
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      <MensagemCampo idErro={idErro} idDica={idDica} erro={erro} dica={dica} />
    </div>
  )
}