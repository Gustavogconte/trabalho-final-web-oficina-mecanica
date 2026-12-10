"use client"

import { type ReactNode, useState } from "react"
import { Botao, Cartao } from "@/modules/comum"

type SecaoEditavelProps = {
  titulo: string
  descricao?: string
  /** Texto do botão que abre o formulário. */
  rotuloEditar?: string
  /** O que aparece com a seção fechada (dados atuais). */
  resumo: ReactNode
  /** O formulário que aparece depois do clique em editar. */
  formulario: ReactNode
}

/**
 * Seção da tela do usuário com botão "Editar" próprio.
 * Depois de salvar, a tela passa key={atualizadoEm}: a seção remonta fechada e com os dados novos.
 */
export default function SecaoEditavel({ titulo, descricao, rotuloEditar = "Editar", resumo, formulario }: SecaoEditavelProps) {
  const [editando, setEditando] = useState(false)

  return (
    <Cartao
      titulo={titulo}
      descricao={descricao}
      acao={
        <Botao type="button" variante={editando ? "fantasma" : "secundario"} aria-expanded={editando} onClick={() => setEditando(!editando)}>
          {editando ? "Cancelar" : rotuloEditar}
        </Botao>
      }
    >
      {editando ? formulario : resumo}
    </Cartao>
  )
}
