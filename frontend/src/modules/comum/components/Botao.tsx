import { classeBotao } from "../services/estilos"
import { BotaoProps } from "../types/comum"

export default function Botao({
  variante = "primario",
  tamanho = "normal",
  carregando = false,
  rotuloCarregando = "Enviando...",
  type = "button",
  disabled,
  className = "",
  children,
  ...props
}: BotaoProps) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={`${classeBotao(variante, tamanho)} ${className}`}
      {...props}
    >
      {carregando ? (
        <>
          <span
            aria-hidden="true"
            className="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
          />
          {rotuloCarregando}
        </>
      ) : (
        children
      )}
    </button>
  )
}