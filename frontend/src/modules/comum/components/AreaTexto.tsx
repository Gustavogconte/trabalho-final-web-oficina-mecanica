import { classeCampo, idsDescricao } from "../services/estilos"
import { AreaTextoProps } from "../types/comum"
import MensagemCampo from "./MensagemCampo"

export default function AreaTexto({ id, rotulo, erro, dica, rows = 4, className = "", ...props }: AreaTextoProps) {
  const { idErro, idDica, descricao } = idsDescricao(id, erro, dica)

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-zinc-800">
        {rotulo}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao}
        className={`${classeCampo(erro)} resize-y ${className}`}
        {...props}
      />
      <MensagemCampo idErro={idErro} idDica={idDica} erro={erro} dica={dica} />
    </div>
  )
}