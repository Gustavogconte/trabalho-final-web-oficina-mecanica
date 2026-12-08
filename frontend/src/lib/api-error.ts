/**
 * Erro devolvido pela API (ou pela falha em falar com ela).
 * `status` segue o código HTTP e `detalhes` traz as mensagens de validação.
 */
export class ApiError extends Error {
  status: number
  detalhes?: string[]

  constructor(status: number, mensagem: string, detalhes?: string[]) {
    super(mensagem)
    this.name = "ApiError"
    this.status = status
    this.detalhes = detalhes
  }
}
