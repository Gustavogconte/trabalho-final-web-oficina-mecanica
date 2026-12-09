import { classeCampo, idsDescricao } from "../services/estilos"
import { CampoProps } from "../types/comum"
import MensagemCampo from "./MensagemCampo"

export default function Campo({ id, rotulo, erro, dica, className = "", ...props }: CampoProps) {
  const { idErro, idDica, descricao } = idsDescricao(id, erro, dica)

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-zinc-800">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao}
        className={`${classeCampo(erro)} ${className}`}
        {...props}
      />
      <MensagemCampo idErro={idErro} idDica={idDica} erro={erro} dica={dica} />
    </div>
  )
}